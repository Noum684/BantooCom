import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { User } from './user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TwoFactorLoginDto } from './twofactor/dto/two-factor.dto';
import { GoogleIdentity } from './strategies/google.strategy';
import { TwoFactorService } from './twofactor/two-factor.service';
import { MailService } from '../mail/mail.service';
import { CompanyService } from '../company/company.service';
import { AuditService } from '../audit/audit.service';
export interface ReqMeta {
    ip?: string;
    userAgent?: string;
}
export declare class AuthService {
    private readonly userRepo;
    private readonly jwtService;
    private readonly mailService;
    private readonly companyService;
    private readonly dataSource;
    private readonly config;
    private readonly twoFactor;
    private readonly audit;
    private readonly logger;
    constructor(userRepo: Repository<User>, jwtService: JwtService, mailService: MailService, companyService: CompanyService, dataSource: DataSource, config: ConfigService, twoFactor: TwoFactorService, audit: AuditService);
    private findByEmail;
    private accessToken;
    private twoFactorSecret;
    private isLocked;
    register(dto: RegisterDto, meta?: ReqMeta): Promise<Record<string, unknown>>;
    login(dto: LoginDto, meta?: ReqMeta): Promise<{
        access_token: string;
        user: Record<string, unknown>;
    } | {
        twoFactorRequired: true;
        twoFactorToken: string;
    }>;
    private twoFactorChallenge;
    loginWithGoogle(g: GoogleIdentity, meta?: ReqMeta): Promise<{
        twoFactorToken: string;
    } | {
        accessToken: string;
    }>;
    loginWithTwoFactor(dto: TwoFactorLoginDto, meta?: ReqMeta): Promise<{
        access_token: string;
        user: Record<string, unknown>;
    }>;
    private completeLogin;
    private registerFailure;
    logoutAll(userId: string, meta?: ReqMeta): Promise<{
        message: string;
    }>;
    findById(id: string): Promise<Record<string, unknown>>;
    forgotPassword(email: string, meta?: ReqMeta): Promise<{
        message: string;
    }>;
    resetPassword(token: string, newPassword: string, meta?: ReqMeta): Promise<{
        message: string;
    }>;
}
