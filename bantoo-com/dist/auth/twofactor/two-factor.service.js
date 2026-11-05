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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwoFactorService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const bcrypt = __importStar(require("bcrypt"));
const user_entity_1 = require("../user/entities/user.entity");
const audit_service_1 = require("../../audit/audit.service");
const secret_crypto_1 = require("./secret-crypto");
const totp_1 = require("./totp");
const ISSUER = 'Bantoo';
const BACKUP_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sha = (s) => (0, crypto_1.createHash)('sha256').update(s).digest('hex');
const normalize = (code) => code.replace(/[\\s-]/g, '').toUpperCase();
function newBackupCodes(count = 10) {
    return Array.from({ length: count }, () => {
        let s = '';
        for (const b of (0, crypto_1.randomBytes)(10))
            s += BACKUP_ALPHABET[b % 32];
        return `${s.slice(0, 5)}-${s.slice(5)};`;
    });
}
let TwoFactorService = class TwoFactorService {
    constructor(users, audit) {
        this.users = users;
        this.audit = audit;
    }
    loadWithSecrets(userId) {
        return this.users
            .createQueryBuilder('u')
            .addSelect(['u.twoFactorSecret', 'u.twoFactorBackupCodes'])
            .where('u.id = :id', { id: userId })
            .getOne();
    }
    async log(userId, action) {
        try {
            await this.audit.log(userId, action, {});
        }
        catch { }
    }
    async status(userId) {
        const u = await this.loadWithSecrets(userId);
        if (!u)
            throw new common_1.BadRequestException('Utilisateur introuvable');
        const left = u.twoFactorBackupCodes ? JSON.parse(u.twoFactorBackupCodes).length : 0;
        return { enabled: u.twoFactorEnabled, backupCodesLeft: u.twoFactorEnabled ? left : 0 };
    }
    async setup(userId) {
        const u = await this.loadWithSecrets(userId);
        if (!u)
            throw new common_1.BadRequestException('Utilisateur introuvable');
        if (u.twoFactorEnabled)
            throw new common_1.BadRequestException('La double authentification est déjà activée');
        const secret = (0, totp_1.generateTotpSecret)();
        await this.users.update(userId, { twoFactorSecret: (0, secret_crypto_1.encryptSecret)(secret) });
        return { secret, otpauthUrl: (0, totp_1.otpauthUrl)(u.email, ISSUER, secret) };
    }
    async enable(userId, code) {
        const u = await this.loadWithSecrets(userId);
        if (!u?.twoFactorSecret)
            throw new common_1.BadRequestException("Lancez d'abord la configuration");
        if (u.twoFactorEnabled)
            throw new common_1.BadRequestException('La double authentification est déjà activée');
        const step = (0, totp_1.matchTotpStep)((0, secret_crypto_1.decryptSecret)(u.twoFactorSecret), normalize(code));
        if (step === null)
            throw new common_1.BadRequestException("Code incorrect. Vérifiez l\\'heure de votre téléphone.");
        const backupCodes = newBackupCodes();
        await this.users.update(userId, {
            twoFactorEnabled: true,
            twoFactorLastStep: step,
            twoFactorBackupCodes: JSON.stringify(backupCodes.map((c) => sha(normalize(c)))),
        });
        await this.log(userId, 'auth.2fa.enabled');
        return { enabled: true, backupCodes };
    }
    async disable(userId, password, code) {
        const u = await this.loadWithSecrets(userId);
        if (!u?.twoFactorEnabled)
            throw new common_1.BadRequestException("La double authentification n'est pas activée");
        if (!u.password || !(await bcrypt.compare(password, u.password))) {
            throw new common_1.BadRequestException('Mot de passe incorrect');
        }
        if (!(await this.verifyCode(u, code)))
            throw new common_1.BadRequestException('Code de vérification incorrect');
        await this.users.update(userId, {
            twoFactorEnabled: false, twoFactorSecret: null, twoFactorBackupCodes: null, twoFactorLastStep: 0,
        });
        await this.log(userId, 'auth.2fa.disabled');
        return { enabled: false };
    }
    async regenerateBackupCodes(userId, code) {
        const u = await this.loadWithSecrets(userId);
        if (!u?.twoFactorEnabled)
            throw new common_1.BadRequestException("La double authentification n'est pas activée");
        if (!(await this.verifyCode(u, code)))
            throw new common_1.BadRequestException('Code de vérification incorrect');
        const backupCodes = newBackupCodes();
        await this.users.update(userId, { twoFactorBackupCodes: JSON.stringify(backupCodes.map((c) => sha(normalize(c)))) });
        await this.log(userId, 'auth.2fa.backup_regenerated');
        return { backupCodes };
    }
    async verifyCode(user, rawCode) {
        const code = normalize(rawCode);
        if (/^\\d{6}$/.test(code)) {
            if (!user.twoFactorSecret)
                return false;
            const step = (0, totp_1.matchTotpStep)((0, secret_crypto_1.decryptSecret)(user.twoFactorSecret), code);
            if (step === null || step <= user.twoFactorLastStep)
                return false;
            const r = await this.users.update({ id: user.id, twoFactorLastStep: (0, typeorm_2.LessThan)(step) }, { twoFactorLastStep: step });
            return !!r.affected;
        }
        if (!/^[A-Z2-9]{10}$/.test(code) || !user.twoFactorBackupCodes)
            return false;
        const hashes = JSON.parse(user.twoFactorBackupCodes);
        const idx = hashes.indexOf(sha(code));
        if (idx < 0)
            return false;
        const next = hashes.filter((_, i) => i !== idx);
        const r = await this.users.update({ id: user.id, twoFactorBackupCodes: user.twoFactorBackupCodes }, { twoFactorBackupCodes: JSON.stringify(next) });
        if (r.affected)
            await this.log(user.id, 'auth.2fa.backup_used');
        return !!r.affected;
    }
};
exports.TwoFactorService = TwoFactorService;
exports.TwoFactorService = TwoFactorService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        audit_service_1.AuditService])
], TwoFactorService);
//# sourceMappingURL=two-factor.service.js.map