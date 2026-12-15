import { Request, Response } from 'express';
import { PlatformAdminService } from './platform-admin.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
declare class StatusDto {
    status: 'active' | 'inactive';
    reason?: string;
}
declare class CreditsDto {
    channel: 'sms' | 'whatsapp';
    amount: number;
    reason: string;
}
declare class PlanDto {
    plan: string;
    expiresAt?: string;
}
declare class AdminFlagDto {
    isPlatformAdmin: boolean;
}
export declare class PlatformAdminController {
    private s;
    constructor(s: PlatformAdminService);
    overview(days?: string): Promise<{
        days: number;
        users: any;
        byPlan: any[];
        messages: any;
        byChannel: any[];
        campaigns: any;
        revenue: {
            total: number;
            last30: number;
            orders: any;
        };
        revenueByKind: any[];
        daily: any[];
        topBuyers: any[];
        recentPurchases: any;
    }>;
    users(q: any): Promise<import("./platform-admin.service").Page<any>>;
    user(id: string): Promise<{
        user: any;
        stats: any;
        purchases: any;
        totalSpent: any;
        activity: any;
        campaigns: any;
    }>;
    status(r: AuthReq, id: string, b: StatusDto): Promise<{
        id: string;
        status: "active" | "inactive";
    }>;
    credits(r: AuthReq, id: string, b: CreditsDto): Promise<any> | {
        error: string;
    };
    plan(r: AuthReq, id: string, b: PlanDto): Promise<{
        id: string;
        plan: string;
        planExpiresAt: Date | null;
    }>;
    admin(r: AuthReq, id: string, b: AdminFlagDto): Promise<{
        id: string;
        isPlatformAdmin: boolean;
    }>;
    purchases(q: any): Promise<{
        items: any;
        total: any;
        page: number;
        limit: number;
        summary: any;
    }>;
    export(q: any, res: Response): Promise<void>;
    recheck(r: AuthReq, id: string): Promise<{
        status: string;
    }>;
    activity(q: any): Promise<import("./platform-admin.service").Page<any>>;
    actions(): Promise<any>;
}
export {};
