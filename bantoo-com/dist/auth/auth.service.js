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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./user/entities/user.entity");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
const jwt_1 = require("@nestjs/jwt");
const mail_service_1 = require("../mail/mail.service");
const company_service_1 = require("../company/company.service");
let AuthService = class AuthService {
    constructor(userRepo, jwtService, mailService, companyService, dataSource) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
        this.mailService = mailService;
        this.companyService = companyService;
        this.dataSource = dataSource;
    }
    async register(dto) {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing)
            throw new common_1.UnauthorizedException('Email déjà utilisé');
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const companyName = dto.companyName?.trim();
        const saved = await this.dataSource.transaction(async (manager) => {
            const users = manager.getRepository(user_entity_1.User);
            const user = await users.save(users.create({ name: dto.name, email: dto.email, password: hashedPassword }));
            if (companyName) {
                await this.companyService.createCompany(user.id, {
                    name: companyName,
                    phone: dto.companyPhone,
                    email: dto.companyEmail,
                    address: dto.companyAddress,
                    website: dto.companyWebsite
                }, manager);
            }
            return user;
        });
        const { password, ...result } = saved;
        return result;
    }
    async login(dto) {
        const user = await this.userRepo.findOne({ where: { email: dto.email } });
        if (!user)
            throw new common_1.UnauthorizedException('Email ou mot de passe incorrect');
        const isMatch = await bcrypt.compare(dto.password, user.password);
        if (!isMatch)
            throw new common_1.UnauthorizedException('Email ou mot de passe incorrect');
        if (user.status === 'inactive')
            throw new common_1.UnauthorizedException('Compte désactivé. Contactez votre administrateur.');
        const payload = { sub: user.id, email: user.email, name: user.name, role: user.roles };
        const { password, ...userWithoutPassword } = user;
        return { access_token: this.jwtService.sign(payload), user: userWithoutPassword };
    }
    async findById(id) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user)
            return null;
        const { password, ...result } = user;
        return result;
    }
    async forgotPassword(email) {
        const user = await this.userRepo.findOne({
            where: { email },
        });
        if (!user) {
            return {
                message: 'Si cet email existe, un lien a été envoyé.',
            };
        }
        const token = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');
        const expiry = new Date(Date.now() + 15 * 60 * 1000);
        await this.userRepo.update(user.id, {
            resetToken: tokenHash,
            resetTokenExpiry: expiry,
        });
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
        await this.mailService.sendPasswordResetEmail(user.email, resetUrl);
        return {
            message: 'Si cet email existe, un lien a été envoyé.',
        };
    }
    async resetPassword(token, newPassword) {
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');
        const user = await this.userRepo.findOne({
            where: { resetToken: tokenHash },
        });
        if (!user)
            throw new common_1.BadRequestException('Token invalide ou expiré');
        const expiry = user.resetTokenExpiry;
        if (!expiry || new Date() > new Date(expiry)) {
            throw new common_1.BadRequestException('Token expiré, veuillez recommencer');
        }
        const hashed = await bcrypt.hash(newPassword, 10);
        await this.userRepo.update(user.id, { password: hashed, resetToken: null, resetTokenExpiry: null });
        return { message: 'Mot de passe réinitialisé avec succès' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        mail_service_1.MailService,
        company_service_1.CompanyService,
        typeorm_2.DataSource])
], AuthService);
//# sourceMappingURL=auth.service.js.map