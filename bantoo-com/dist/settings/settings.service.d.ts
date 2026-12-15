import { Repository } from 'typeorm';
import { User } from '../auth/user/entities/user.entity';
import { CompanyService } from '../company/company.service';
export declare class SettingsService {
    private userRepo;
    private readonly companyService;
    constructor(userRepo: Repository<User>, companyService: CompanyService);
    getCompany(userId: string): Promise<{
        id: string;
        companyName: string;
        companyPhone: string;
        companyEmail: string;
        companyAddress: string;
        companyWebsite: string;
        companyLogo: string;
        role: import("../company/entities/company-member.entity").CompanyRole;
    }>;
    updateCompany(userId: string, data: any): Promise<{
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
    getProfile(userId: string): Promise<{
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
    updateProfile(userId: string, data: {
        name?: string;
        email?: string;
    }): Promise<{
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
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{
        message: string;
    }>;
}
