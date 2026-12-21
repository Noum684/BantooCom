import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
import { TwoFactorLoginDto } from './twofactor/dto/two-factor.dto';
import { GoogleIdentity } from './strategies/google.strategy';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class AuthController {
    private authService;
    private config;
    constructor(authService: AuthService, config: ConfigService);
    register(dto: RegisterDto, req: Request): Promise<Record<string, unknown>>;
    login(dto: LoginDto, req: Request): Promise<{
        access_token: string;
        user: Record<string, unknown>;
    } | {
        twoFactorRequired: true;
        twoFactorToken: string;
    }>;
    loginTwoFactor(dto: TwoFactorLoginDto, req: Request): Promise<{
        access_token: string;
        user: Record<string, unknown>;
    }>;
    googleLogin(): void;
    googleCallback(req: Request & {
        user?: GoogleIdentity | null;
    }, res: Response): Promise<void>;
    me(req: AuthReq): Promise<Record<string, unknown>>;
    logoutAll(req: AuthReq): Promise<{
        message: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto, req: Request): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto, req: Request): Promise<{
        message: string;
    }>;
}
export {};
