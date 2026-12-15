import { Request } from 'express';
import { SettingsService } from './settings.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class SettingsController {
    private settingsService;
    constructor(settingsService: SettingsService);
    getCompany(req: AuthReq): Promise<{
        id: string;
        companyName: string;
        companyPhone: string;
        companyEmail: string;
        companyAddress: string;
        companyWebsite: string;
        companyLogo: string;
        role: import("../company/entities/company-member.entity").CompanyRole;
    }>;
    updateCompany(req: AuthReq, body: any): Promise<{
        message: string;
        company: {
            id: string;
            companyName: string;
            companyPhone: string;
            companyEmail: string;
            companyAddress: string;
            companyWebsite: string;
            companyLogo: string;
            role: import("../company/entities/company-member.entity").CompanyRole;
        };
    }>;
    getProfile(req: AuthReq): Promise<{
        id: string;
        name: string;
        email: string;
        roles: import("../auth/roles/entities/role.entity").Role[];
        status: string;
        isPlatformAdmin: boolean;
        avatar: string;
        googleId: string;
        resetToken: string;
        resetTokenExpiry: Date;
        contacts: import("../contact/entities/contact.entity").Contact[];
        campagns: import("../compagn/entities/compagn.entity").Campagn[];
        templates: import("../templates/entities/templates.entity").Template[];
        permission: any;
        plan: "free" | "starter" | "business" | "enterprise";
        smsCredits: number;
        whatsappCredits: number;
        planExpiresAt: Date;
        autoRenew: boolean;
        tokenVersion: number;
        failedLogins: number;
        lockedUntil: Date | null;
        lastLoginAt: Date | null;
        twoFactorEnabled: boolean;
        twoFactorSecret: string | null;
        twoFactorBackupCodes: string | null;
        twoFactorLastStep: number;
        createdAt: Date;
    }>;
    updateProfile(req: AuthReq, body: any): Promise<{
        id: string;
        name: string;
        email: string;
        roles: import("../auth/roles/entities/role.entity").Role[];
        status: string;
        isPlatformAdmin: boolean;
        avatar: string;
        googleId: string;
        resetToken: string;
        resetTokenExpiry: Date;
        contacts: import("../contact/entities/contact.entity").Contact[];
        campagns: import("../compagn/entities/compagn.entity").Campagn[];
        templates: import("../templates/entities/templates.entity").Template[];
        permission: any;
        plan: "free" | "starter" | "business" | "enterprise";
        smsCredits: number;
        whatsappCredits: number;
        planExpiresAt: Date;
        autoRenew: boolean;
        tokenVersion: number;
        failedLogins: number;
        lockedUntil: Date | null;
        lastLoginAt: Date | null;
        twoFactorEnabled: boolean;
        twoFactorSecret: string | null;
        twoFactorBackupCodes: string | null;
        twoFactorLastStep: number;
        createdAt: Date;
    }>;
    changePassword(req: AuthReq, body: {
        currentPassword: string;
        newPassword: string;
    }): Promise<{
        message: string;
    }>;
}
export {};
