import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { DataSource, MoreThan, QueryFailedError, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from './user/entities/user.entity';
import { publicUser } from './user/public-user';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TwoFactorLoginDto } from './twofactor/dto/two-factor.dto';
import { GoogleIdentity } from './strategies/google.strategy';
import { TwoFactorService } from './twofactor/two-factor.service';
import { MailService } from '../mail/mail.service';
import { CompanyService } from '../company/company.service';
import { AuditService } from '../audit/audit.service';
import { BCRYPT_COST } from '../common/password';

const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 15 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const TWO_FACTOR_TOKEN_TTL = '5m';
const GENERIC_RESET_MESSAGE = 'Si cet email existe, un lien a été envoyé.';
// Comparé quand l'email n'existe pas : le temps de réponse ne révèle pas l'existence du compte.
const DUMMY_HASH = bcrypt.hashSync('bantoo-dummy-password', BCRYPT_COST);

export interface ReqMeta {
  ip?: string;
  userAgent?: string;
}

const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const normalizeEmail = (e: string) => e.trim().toLowerCase();

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly companyService: CompanyService,
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
    private readonly twoFactor: TwoFactorService,
    private readonly audit: AuditService,
  ) {}

  /** Recherche insensible à la casse : fonctionne aussi pour les comptes créés avant la normalisation. */
  private findByEmail(email: string) {
    return this.userRepo
      .createQueryBuilder('u')
      .where('LOWER(u.email) = :email', { email: normalizeEmail(email) })
      .getOne();
  }

  private accessToken(user: User) {
    return this.jwtService.sign({ sub: user.id, email: user.email, name: user.name, tv: user.tokenVersion });
  }

  /** Secret distinct du jeton d'accès : un jeton 2FA ne peut jamais servir d'accès. */
  private twoFactorSecret() {
    return `${this.config.getOrThrow<string>('JWT_SECRET')}:2fa`;
  }

  private isLocked(user: User) {
    return !!user.lockedUntil && user.lockedUntil.getTime() > Date.now();
  }

  // ───────────────────────── Inscription ─────────────────────────

  async register(dto: RegisterDto, meta: ReqMeta = {}) {
    const email = normalizeEmail(dto.email);
    if (await this.findByEmail(email)) throw new ConflictException('Email déjà utilisé');

    const hashedPassword = await bcrypt.hash(dto.password, BCRYPT_COST);
    const companyName = dto.companyName?.trim();

    try {
      const saved = await this.dataSource.transaction(async (manager) => {
        const users = manager.getRepository(User);
        const user = await users.save(
          users.create({ name: dto.name.trim(), email, password: hashedPassword }),
        );
        if (companyName) {
          await this.companyService.createCompany(
            user.id,
            {
              name: companyName,
              phone: dto.companyPhone,
              email: dto.companyEmail,
              address: dto.companyAddress,
              website: dto.companyWebsite,
            },
            manager,
          );
        }
        return user;
      });
      await this.audit.log(saved.id, 'auth.register', { withCompany: !!companyName }, meta.ip, meta.userAgent);
      return publicUser(saved);
    } catch (err) {
      // Deux inscriptions simultanées avec le même email : la contrainte unique tranche.
      if (err instanceof QueryFailedError && (err as any).driverError?.code === '23505') {
        throw new ConflictException('Email déjà utilisé');
      }
      throw err;
    }
  }

  // ───────────────────────── Connexion ─────────────────────────

  async login(dto: LoginDto, meta: ReqMeta = {}) {
    const user = await this.findByEmail(dto.email);

    // Toujours un bcrypt.compare, même sans compte : temps de réponse identique.
    const isMatch = await bcrypt.compare(dto.password, user?.password || DUMMY_HASH);
    const invalid = new UnauthorizedException('Email ou mot de passe incorrect');

    if (!user) throw invalid;

    if (this.isLocked(user)) {
      await this.audit.log(user.id, 'auth.login.blocked', {}, meta.ip, meta.userAgent);
      throw new UnauthorizedException('Trop de tentatives. Réessayez dans quelques minutes.');
    }

    if (!isMatch) {
      await this.registerFailure(user, meta);
      throw invalid;
    }

    // Vérifié seulement après le mot de passe : on ne révèle pas l'état d'un compte à qui ne le connaît pas.
    if (user.status === 'inactive') {
      throw new UnauthorizedException('Compte désactivé. Contactez votre administrateur.');
    }

    if (user.twoFactorEnabled) {
      // Le compteur d'échecs n'est PAS remis à zéro ici : seule la connexion complète le fait.
      return { twoFactorRequired: true as const, twoFactorToken: this.twoFactorChallenge(user) };
    }

    return this.completeLogin(user, meta);
  }

  /** Jeton intermédiaire (5 min) : prouve que le mot de passe, ou Google, a été validé ; il ne donne aucun accès. */
  private twoFactorChallenge(user: User) {
    return this.jwtService.sign(
      { sub: user.id, purpose: '2fa', tv: user.tokenVersion },
      { secret: this.twoFactorSecret(), expiresIn: TWO_FACTOR_TOKEN_TTL },
    );
  }

  /** Connexion via Google : retrouve le compte (googleId, puis email), le crée au besoin, applique la 2FA. */
  async loginWithGoogle(
    g: GoogleIdentity,
    meta: ReqMeta = {},
  ): Promise<{ twoFactorToken: string } | { accessToken: string }> {
    // Sans email vérifié par Google, rattacher le compte à une adresse permettrait de prendre celui d'un autre.
    if (!g.googleId || !g.email || !g.emailVerified) {
      throw new UnauthorizedException('Email Google non vérifié');
    }

    let user = await this.userRepo.findOne({ where: { googleId: g.googleId } });

    if (!user) {
      user = await this.findByEmail(g.email);
      if (user) {
        if (user.googleId && user.googleId !== g.googleId) {
          throw new UnauthorizedException('Ce compte est lié à un autre compte Google');
        }
        // Rattachement d'un compte existant : on révoque les sessions ouvertes par précaution.
        await this.userRepo.update(user.id, {
          googleId: g.googleId,
          avatar: user.avatar ?? g.avatar,
          tokenVersion: () => '"tokenVersion" + 1',
        } as any);
        user.googleId = g.googleId;
        user.tokenVersion += 1;
        await this.audit.log(user.id, 'auth.google.linked', {}, meta.ip, meta.userAgent);
      } else {
        // La colonne password est obligatoire : mot de passe aléatoire que personne ne connaît
        // (l'utilisateur pourra en définir un via « Mot de passe oublié »).
        const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), BCRYPT_COST);
        user = await this.userRepo.save(
          this.userRepo.create({
            name: g.name.slice(0, 100),
            email: g.email,
            password,
            googleId: g.googleId,
            avatar: g.avatar,
          }),
        );
        await this.audit.log(user.id, 'auth.register', { google: true }, meta.ip, meta.userAgent);
      }
    }

    if (user.status === 'inactive') {
      throw new UnauthorizedException('Compte désactivé. Contactez votre administrateur.');
    }

    if (user.twoFactorEnabled) return { twoFactorToken: this.twoFactorChallenge(user) };

    const { access_token } = await this.completeLogin(user, meta);
    return { accessToken: access_token };
  }

  /** Étape 2 : code TOTP ou code de secours, avec le jeton intermédiaire reçu au login. */
  async loginWithTwoFactor(dto: TwoFactorLoginDto, meta: ReqMeta = {}) {
    const expired = new UnauthorizedException('Vérification expirée, reconnectez-vous');

    let payload: { sub: string; purpose?: string; tv?: number };
    try {
      payload = this.jwtService.verify(dto.twoFactorToken, { secret: this.twoFactorSecret() });
    } catch {
      throw expired;
    }
    if (payload.purpose !== '2fa') throw expired;

    const user = await this.twoFactor.loadWithSecrets(payload.sub);
    if (
      !user ||
      !user.twoFactorEnabled ||
      user.status === 'inactive' ||
      user.tokenVersion !== payload.tv
    ) {
      throw expired;
    }

    if (this.isLocked(user)) {
      throw new UnauthorizedException('Trop de tentatives. Réessayez dans quelques minutes.');
    }

    if (!(await this.twoFactor.verifyCode(user, dto.code))) {
      // Un code à 6 chiffres se devine : chaque échec compte dans le verrouillage.
      await this.registerFailure(user, meta);
      throw new UnauthorizedException('Code de vérification incorrect');
    }

    return this.completeLogin(user, meta);
  }

  private async completeLogin(user: User, meta: ReqMeta) {
    await this.userRepo.update(user.id, { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() });
    await this.audit.log(user.id, 'auth.login', { twoFactor: user.twoFactorEnabled }, meta.ip, meta.userAgent);
    return { access_token: this.accessToken(user), user: publicUser(user) };
  }

  /** Incrément atomique (pas de lecture-puis-écriture) : des tentatives simultanées ne contournent pas le compteur. */
  private async registerFailure(user: User, meta: ReqMeta) {
    await this.userRepo.increment({ id: user.id }, 'failedLogins', 1);
    const fresh = await this.userRepo.findOne({ where: { id: user.id }, select: { id: true, failedLogins: true } });

    if (fresh && fresh.failedLogins >= MAX_FAILED_LOGINS) {
      await this.userRepo.update(user.id, {
        failedLogins: 0,
        lockedUntil: new Date(Date.now() + LOCK_MS),
      });
      await this.audit.log(user.id, 'auth.login.locked', {}, meta.ip, meta.userAgent);
    } else {
      await this.audit.log(user.id, 'auth.login.failed', {}, meta.ip, meta.userAgent);
    }
  }

  // ───────────────────────── Profil ─────────────────────────

  /** « Déconnecter partout » : invalide tous les jetons déjà émis, y compris celui de l'appareil courant. */
  async logoutAll(userId: string, meta: ReqMeta = {}) {
    await this.userRepo.update(userId, { tokenVersion: () => '"tokenVersion" + 1' } as any);
    await this.audit.log(userId, 'auth.logout_all', {}, meta.ip, meta.userAgent);
    return { message: 'Toutes les sessions ont été déconnectées' };
  }

  async findById(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new UnauthorizedException('Utilisateur introuvable');
    return publicUser(user);
  }

  // ───────────────────────── Mot de passe oublié ─────────────────────────

  async forgotPassword(email: string, meta: ReqMeta = {}) {
    const user = await this.findByEmail(email);
    if (!user) return { message: GENERIC_RESET_MESSAGE };

    const frontendUrl = this.config.get<string>('FRONTEND_URL')?.replace(/\/$/, '');
    if (!frontendUrl) {
      this.logger.error('FRONTEND_URL non défini : impossible de construire le lien de réinitialisation');
      return { message: GENERIC_RESET_MESSAGE };
    }

    const token = crypto.randomBytes(32).toString('hex');
    await this.userRepo.update(user.id, {
      resetToken: sha256(token),
      resetTokenExpiry: new Date(Date.now() + RESET_TTL_MS),
    });
    await this.audit.log(user.id, 'auth.password.forgot', {}, meta.ip, meta.userAgent);

    // Sans await : le temps de réponse ne dépend ni de l'existence du compte, ni de la vitesse du SMTP,
    // et une panne d'envoi ne révèle rien à l'appelant.
    this.mailService
      .sendPasswordResetEmail(user.email, `${frontendUrl}/reset-password?token=${token}`)
      .catch((e) => this.logger.error(`Échec d'envoi du mail de réinitialisation : ${e?.message}`));

    return { message: GENERIC_RESET_MESSAGE };
  }

  async resetPassword(token: string, newPassword: string, meta: ReqMeta = {}) {
    const tokenHash = sha256(token);

    // L'expiration est vérifiée dans la requête elle-même.
    const user = await this.userRepo.findOne({
      where: { resetToken: tokenHash, resetTokenExpiry: MoreThan(new Date()) },
    });
    if (!user) throw new BadRequestException('Token invalide ou expiré');

    const hashed = await bcrypt.hash(newPassword, BCRYPT_COST);

    // Mise à jour conditionnelle : un même lien ne peut servir qu'une fois, même si deux requêtes arrivent ensemble.
    const result = await this.userRepo.update(
      { id: user.id, resetToken: tokenHash },
      {
        password: hashed,
        resetToken: null,
        resetTokenExpiry: null,
        failedLogins: 0,
        lockedUntil: null,
        // Révoque toutes les sessions ouvertes (si le mot de passe avait fuité, l'attaquant est déconnecté).
        tokenVersion: () => '"tokenVersion" + 1',
      } as any,
    );
    if (!result.affected) throw new BadRequestException('Token invalide ou expiré');

    await this.audit.log(user.id, 'auth.password.reset', {}, meta.ip, meta.userAgent);
    return { message: 'Mot de passe réinitialisé avec succès' };
  }
}
