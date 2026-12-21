"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
const user_entity_1 = require("./user/entities/user.entity");
const public_user_1 = require("./user/public-user");
const two_factor_service_1 = require("./twofactor/two-factor.service");
const mail_service_1 = require("../mail/mail.service");
const company_service_1 = require("../company/company.service");
const audit_service_1 = require("../audit/audit.service");
const password_1 = require("../common/password");
const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 15 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const TWO_FACTOR_TOKEN_TTL = '5m';
const GENERIC_RESET_MESSAGE = 'Si cet email existe, un lien a été envoyé.';
const DUMMY_HASH = bcrypt.hashSync('bantoo-dummy-password', password_1.BCRYPT_COST);
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const normalizeEmail = (e) => e.trim().toLowerCase();
let AuthService = AuthService_1 = class AuthService {
    constructor(userRepo, jwtService, mailService, companyService, dataSource, config, twoFactor, audit) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
        this.mailService = mailService;
        this.companyService = companyService;
        this.dataSource = dataSource;
        this.config = config;
        this.twoFactor = twoFactor;
        this.audit = audit;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    findByEmail(email) {
        return this.userRepo
            .createQueryBuilder('u')
            .where('LOWER(u.email) = :email', { email: normalizeEmail(email) })
            .getOne();
    }
    accessToken(user) {
        return this.jwtService.sign({ sub: user.id, email: user.email, name: user.name, tv: user.tokenVersion });
    }
    twoFactorSecret() {
        return `${this.config.getOrThrow('JWT_SECRET')}:2fa`;
    }
    isLocked(user) {
        return !!user.lockedUntil && user.lockedUntil.getTime() > Date.now();
    }
    async register(dto, meta = {}) {
        const email = normalizeEmail(dto.email);
        if (await this.findByEmail(email))
            throw new common_1.ConflictException('Email déjà utilisé');
        const hashedPassword = await bcrypt.hash(dto.password, password_1.BCRYPT_COST);
        const companyName = dto.companyName?.trim();
        try {
            const saved = await this.dataSource.transaction(async (manager) => {
                const users = manager.getRepository(user_entity_1.User);
                const user = await users.save(users.create({ name: dto.name.trim(), email, password: hashedPassword }));
                if (companyName) {
                    await this.companyService.createCompany(user.id, {
                        name: companyName,
                        phone: dto.companyPhone,
                        email: dto.companyEmail,
                        address: dto.companyAddress,
                        website: dto.companyWebsite,
                    }, manager);
                }
                return user;
            });
            await this.audit.log(saved.id, 'auth.register', { withCompany: !!companyName }, meta.ip, meta.userAgent);
            return (0, public_user_1.publicUser)(saved);
        }
        catch (err) {
            if (err instanceof typeorm_2.QueryFailedError && err.driverError?.code === '23505') {
                throw new common_1.ConflictException('Email déjà utilisé');
            }
            throw err;
        }
    }
    async login(dto, meta = {}) {
        const user = await this.findByEmail(dto.email);
        const isMatch = await bcrypt.compare(dto.password, user?.password || DUMMY_HASH);
        const invalid = new common_1.UnauthorizedException('Email ou mot de passe incorrect');
        if (!user)
            throw invalid;
        if (this.isLocked(user)) {
            await this.audit.log(user.id, 'auth.login.blocked', {}, meta.ip, meta.userAgent);
            throw new common_1.UnauthorizedException('Trop de tentatives. Réessayez dans quelques minutes.');
        }
        if (!isMatch) {
            await this.registerFailure(user, meta);
            throw invalid;
        }
        if (user.status === 'inactive') {
            throw new common_1.UnauthorizedException('Compte désactivé. Contactez votre administrateur.');
        }
        if (user.twoFactorEnabled) {
            return { twoFactorRequired: true, twoFactorToken: this.twoFactorChallenge(user) };
        }
        return this.completeLogin(user, meta);
    }
    twoFactorChallenge(user) {
        return this.jwtService.sign({ sub: user.id, purpose: '2fa', tv: user.tokenVersion }, { secret: this.twoFactorSecret(), expiresIn: TWO_FACTOR_TOKEN_TTL });
    }
    async loginWithGoogle(g, meta = {}) {
        if (!g.googleId || !g.email || !g.emailVerified) {
            throw new common_1.UnauthorizedException('Email Google non vérifié');
        }
        let user = await this.userRepo.findOne({ where: { googleId: g.googleId } });
        if (!user) {
            user = await this.findByEmail(g.email);
            if (user) {
                if (user.googleId && user.googleId !== g.googleId) {
                    throw new common_1.UnauthorizedException('Ce compte est lié à un autre compte Google');
                }
                await this.userRepo.update(user.id, {
                    googleId: g.googleId,
                    avatar: user.avatar ?? g.avatar,
                    tokenVersion: () => '"tokenVersion" + 1',
                });
                user.googleId = g.googleId;
                user.tokenVersion += 1;
                await this.audit.log(user.id, 'auth.google.linked', {}, meta.ip, meta.userAgent);
            }
            else {
                const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), password_1.BCRYPT_COST);
                user = await this.userRepo.save(this.userRepo.create({
                    name: g.name.slice(0, 100),
                    email: g.email,
                    password,
                    googleId: g.googleId,
                    avatar: g.avatar,
                }));
                await this.audit.log(user.id, 'auth.register', { google: true }, meta.ip, meta.userAgent);
            }
        }
        if (user.status === 'inactive') {
            throw new common_1.UnauthorizedException('Compte désactivé. Contactez votre administrateur.');
        }
        if (user.twoFactorEnabled)
            return { twoFactorToken: this.twoFactorChallenge(user) };
        const { access_token } = await this.completeLogin(user, meta);
        return { accessToken: access_token };
    }
    async loginWithTwoFactor(dto, meta = {}) {
        const expired = new common_1.UnauthorizedException('Vérification expirée, reconnectez-vous');
        let payload;
        try {
            payload = this.jwtService.verify(dto.twoFactorToken, { secret: this.twoFactorSecret() });
        }
        catch {
            throw expired;
        }
        if (payload.purpose !== '2fa')
            throw expired;
        const user = await this.twoFactor.loadWithSecrets(payload.sub);
        if (!user ||
            !user.twoFactorEnabled ||
            user.status === 'inactive' ||
            user.tokenVersion !== payload.tv) {
            throw expired;
        }
        if (this.isLocked(user)) {
            throw new common_1.UnauthorizedException('Trop de tentatives. Réessayez dans quelques minutes.');
        }
        if (!(await this.twoFactor.verifyCode(user, dto.code))) {
            await this.registerFailure(user, meta);
            throw new common_1.UnauthorizedException('Code de vérification incorrect');
        }
        return this.completeLogin(user, meta);
    }
    async completeLogin(user, meta) {
        await this.userRepo.update(user.id, { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() });
        await this.audit.log(user.id, 'auth.login', { twoFactor: user.twoFactorEnabled }, meta.ip, meta.userAgent);
        return { access_token: this.accessToken(user), user: (0, public_user_1.publicUser)(user) };
    }
    async registerFailure(user, meta) {
        await this.userRepo.increment({ id: user.id }, 'failedLogins', 1);
        const fresh = await this.userRepo.findOne({ where: { id: user.id }, select: { id: true, failedLogins: true } });
        if (fresh && fresh.failedLogins >= MAX_FAILED_LOGINS) {
            await this.userRepo.update(user.id, {
                failedLogins: 0,
                lockedUntil: new Date(Date.now() + LOCK_MS),
            });
            await this.audit.log(user.id, 'auth.login.locked', {}, meta.ip, meta.userAgent);
        }
        else {
            await this.audit.log(user.id, 'auth.login.failed', {}, meta.ip, meta.userAgent);
        }
    }
    async logoutAll(userId, meta = {}) {
        await this.userRepo.update(userId, { tokenVersion: () => '"tokenVersion" + 1' });
        await this.audit.log(userId, 'auth.logout_all', {}, meta.ip, meta.userAgent);
        return { message: 'Toutes les sessions ont été déconnectées' };
    }
    async findById(id) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user)
            throw new common_1.UnauthorizedException('Utilisateur introuvable');
        return (0, public_user_1.publicUser)(user);
    }
    async forgotPassword(email, meta = {}) {
        const user = await this.findByEmail(email);
        if (!user)
            return { message: GENERIC_RESET_MESSAGE };
        const frontendUrl = this.config.get('FRONTEND_URL')?.replace(/\/$/, '');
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
        this.mailService
            .sendPasswordResetEmail(user.email, `${frontendUrl}/reset-password?token=${token}`)
            .catch((e) => this.logger.error(`Échec d'envoi du mail de réinitialisation : ${e?.message}`));
        return { message: GENERIC_RESET_MESSAGE };
    }
    async resetPassword(token, newPassword, meta = {}) {
        const tokenHash = sha256(token);
        const user = await this.userRepo.findOne({
            where: { resetToken: tokenHash, resetTokenExpiry: (0, typeorm_2.MoreThan)(new Date()) },
        });
        if (!user)
            throw new common_1.BadRequestException('Token invalide ou expiré');
        const hashed = await bcrypt.hash(newPassword, password_1.BCRYPT_COST);
        const result = await this.userRepo.update({ id: user.id, resetToken: tokenHash }, {
            password: hashed,
            resetToken: null,
            resetTokenExpiry: null,
            failedLogins: 0,
            lockedUntil: null,
            tokenVersion: () => '"tokenVersion" + 1',
        });
        if (!result.affected)
            throw new common_1.BadRequestException('Token invalide ou expiré');
        await this.audit.log(user.id, 'auth.password.reset', {}, meta.ip, meta.userAgent);
        return { message: 'Mot de passe réinitialisé avec succès' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        mail_service_1.MailService,
        company_service_1.CompanyService,
        typeorm_2.DataSource,
        config_1.ConfigService,
        two_factor_service_1.TwoFactorService,
        audit_service_1.AuditService])
], AuthService);
//# sourceMappingURL=auth.service.js.map