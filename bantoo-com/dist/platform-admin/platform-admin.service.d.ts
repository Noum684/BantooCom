import { OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { BillingService } from '../billing/billing.service';
export interface Page<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
}
export declare class PlatformAdminService implements OnApplicationBootstrap {
    private ds;
    private audit;
    private billing;
    private readonly logger;
    constructor(ds: DataSource, audit: AuditService, billing: BillingService);
    onApplicationBootstrap(): Promise<void>;
    overview(daysRaw?: any): Promise<{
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
    users(f: {
        q?: string;
        status?: string;
        plan?: string;
        sort?: string;
        page?: any;
        limit?: any;
    }): Promise<Page<any>>;
    userDetail(id: string): Promise<{
        user: any;
        stats: any;
        purchases: any;
        totalSpent: any;
        activity: any;
        campaigns: any;
    }>;
    private target;
    setStatus(adminId: string, id: string, status: 'active' | 'inactive', reason?: string): Promise<{
        id: string;
        status: "active" | "inactive";
    }>;
    adjustCredits(adminId: string, id: string, channel: 'sms' | 'whatsapp', amount: number, reason: string): Promise<any>;
    setPlan(adminId: string, id: string, plan: string, expiresAt?: string): Promise<{
        id: string;
        plan: string;
        planExpiresAt: Date | null;
    }>;
    setAdmin(adminId: string, id: string, value: boolean): Promise<{
        id: string;
        isPlatformAdmin: boolean;
    }>;
    recheckPurchase(adminId: string, id: string): Promise<{
        status: string;
    }>;
    private purchasesWhere;
    private readonly PURCHASES;
    purchasesQuery(f: {
        type?: string;
        status?: string;
        q?: string;
        from?: string;
        to?: string;
        userId?: string;
        page?: any;
        limit?: any;
    }): Promise<{
        items: any;
        total: any;
        page: number;
        limit: number;
        summary: any;
    }>;
    purchasesCsv(f: any): Promise<string>;
    activity(f: {
        q?: string;
        action?: string;
        userId?: string;
        from?: string;
        to?: string;
        page?: any;
        limit?: any;
    }): Promise<Page<any>>;
    activityActions(): Promise<any>;
}
