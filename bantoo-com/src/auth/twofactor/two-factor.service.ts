import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { User } from '../user/entities/user.entity';
import { AuditService } from '../../audit/audit.service';
import { decryptSecret, encryptSecret } from './secret-crypto';
import { generateTotpSecret, matchTotpStep, otpauthUrl } from './totp';

const ISSUER = 'Bantoo';
const BACKUP_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 symboles, sans 0/O/1/I
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const normalize = (code: string) => code.replace(/[\\s-]/g, '').toUpperCase();

function newBackupCodes(count = 10): string[] {
  return Array.from({ length: count }, () => {
    let s = '';
    for (const b of randomBytes(10)) s += BACKUP_ALPHABET[b % 32];
    return `${s.slice(0, 5)}-${s.slice(5)};`
  });
}

@Injectable()
export class TwoFactorService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private audit: AuditService,
  ) {}

  /** Charge l'utilisateur AVEC les colonnes secrètes (select: false par défaut). */
  loadWithSecrets(userId: string) {
    return this.users
      .createQueryBuilder('u')
      .addSelect(['u.twoFactorSecret', 'u.twoFactorBackupCodes'])
      .where('u.id = :id', { id: userId })
      .getOne();
  }

  private async log(userId: string, action: string) {
    try { await this.audit.log(userId, action, {}); } catch { /* l'audit ne doit jamais bloquer */ }
  }

  async status(userId: string) {
    const u = await this.loadWithSecrets(userId);
    if (!u) throw new BadRequestException('Utilisateur introuvable');
    const left = u.twoFactorBackupCodes ? (JSON.parse(u.twoFactorBackupCodes) as string[]).length : 0;
    return { enabled: u.twoFactorEnabled, backupCodesLeft: u.twoFactorEnabled ? left : 0 };
  }

  /** Étape 1 : génère un secret (non actif tant que le premier code n'a pas été validé). */
  async setup(userId: string) {
    const u = await this.loadWithSecrets(userId);
    if (!u) throw new BadRequestException('Utilisateur introuvable');
    if (u.twoFactorEnabled) throw new BadRequestException('La double authentification est déjà activée');
    const secret = generateTotpSecret();
    await this.users.update(userId, { twoFactorSecret: encryptSecret(secret) });
    return { secret, otpauthUrl: otpauthUrl(u.email, ISSUER, secret) };
  }

  /** Étape 2 : l'utilisateur prouve qu'il a bien scanné le QR code, puis reçoit ses codes de secours (une seule fois). */
  async enable(userId: string, code: string) {
    const u = await this.loadWithSecrets(userId);
    if (!u?.twoFactorSecret) throw new BadRequestException("Lancez d'abord la configuration");
    if (u.twoFactorEnabled) throw new BadRequestException('La double authentification est déjà activée');
    const step = matchTotpStep(decryptSecret(u.twoFactorSecret), normalize(code));
    if (step === null) throw new BadRequestException("Code incorrect. Vérifiez l\\'heure de votre téléphone.");

    const backupCodes = newBackupCodes();
    await this.users.update(userId, {
      twoFactorEnabled: true,
      twoFactorLastStep: step,
      twoFactorBackupCodes: JSON.stringify(backupCodes.map((c) => sha(normalize(c)))),
    });
    await this.log(userId, 'auth.2fa.enabled');
    return { enabled: true, backupCodes };
  }

  async disable(userId: string, password: string, code: string) {
    const u = await this.loadWithSecrets(userId);
    if (!u?.twoFactorEnabled) throw new BadRequestException("La double authentification n'est pas activée");
    if (!u.password || !(await bcrypt.compare(password, u.password))) {
      throw new BadRequestException('Mot de passe incorrect');
    }
    if (!(await this.verifyCode(u, code))) throw new BadRequestException('Code de vérification incorrect');
    await this.users.update(userId, {
      twoFactorEnabled: false, twoFactorSecret: null, twoFactorBackupCodes: null, twoFactorLastStep: 0,
    });
    await this.log(userId, 'auth.2fa.disabled');
    return { enabled: false };
  }

  async regenerateBackupCodes(userId: string, code: string) {
    const u = await this.loadWithSecrets(userId);
    if (!u?.twoFactorEnabled) throw new BadRequestException("La double authentification n'est pas activée");
    if (!(await this.verifyCode(u, code))) throw new BadRequestException('Code de vérification incorrect');
    const backupCodes = newBackupCodes();
    await this.users.update(userId, { twoFactorBackupCodes: JSON.stringify(backupCodes.map((c) => sha(normalize(c)))) });
    await this.log(userId, 'auth.2fa.backup_regenerated');
    return { backupCodes };
  }

  /**
   * Valide un code TOTP (6 chiffres) ou un code de secours. Chaque code ne sert qu'une fois :
   *  - TOTP : la période doit être strictement postérieure à la dernière acceptée (anti-rejeu) ;
   *  - secours : retiré de la liste (mise à jour conditionnelle, sûre en cas de requêtes simultanées).
   * user doit avoir été chargé avec loadWithSecrets().
   */
  async verifyCode(user: User, rawCode: string): Promise<boolean> {
    const code = normalize(rawCode);

    if (/^\\d{6}$/.test(code)) {
      if (!user.twoFactorSecret) return false;
      const step = matchTotpStep(decryptSecret(user.twoFactorSecret), code);
      if (step === null || step <= user.twoFactorLastStep) return false;
      const r = await this.users.update({ id: user.id, twoFactorLastStep: LessThan(step) }, { twoFactorLastStep: step });
      return !!r.affected;
    }

    if (!/^[A-Z2-9]{10}$/.test(code) || !user.twoFactorBackupCodes) return false;
    const hashes: string[] = JSON.parse(user.twoFactorBackupCodes);
    const idx = hashes.indexOf(sha(code));
    if (idx < 0) return false;
    const next = hashes.filter((_, i) => i !== idx);
    const r = await this.users.update(
      { id: user.id, twoFactorBackupCodes: user.twoFactorBackupCodes },
      { twoFactorBackupCodes: JSON.stringify(next) },
    );
    if (r.affected) await this.log(user.id, 'auth.2fa.backup_used');
    return !!r.affected;
  }
}