import { Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        id: string;
        name: string;
        email: string;
        roles: import("./roles/entities/role.entity").Role[];
        status: string;
        resetToken: string;
        resetTokenExpiry: Date;
        createdAt: Date;
        contacts: import("../contact/entities/contact.entity").Contact[];
        campagns: import("../compagn/entities/compagn.entity").Campagn[];
        templates: import("../templates/entities/templates.entity").Template[];
        permission: any;
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            roles: import("./roles/entities/role.entity").Role[];
            status: string;
            resetToken: string;
            resetTokenExpiry: Date;
            createdAt: Date;
            contacts: import("../contact/entities/contact.entity").Contact[];
            campagns: import("../compagn/entities/compagn.entity").Campagn[];
            templates: import("../templates/entities/templates.entity").Template[];
            permission: any;
        };
    }>;
    me(req: AuthReq): Promise<{
        id: string;
        name: string;
        email: string;
        roles: import("./roles/entities/role.entity").Role[];
        status: string;
        resetToken: string;
        resetTokenExpiry: Date;
        createdAt: Date;
        contacts: import("../contact/entities/contact.entity").Contact[];
        campagns: import("../compagn/entities/compagn.entity").Campagn[];
        templates: import("../templates/entities/templates.entity").Template[];
        permission: any;
    } | null>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
export {};
