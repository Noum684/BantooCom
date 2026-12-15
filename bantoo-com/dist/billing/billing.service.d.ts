import { DataSource, Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Subscription, PlanType } from './entities/subscription.entity';
import { CreditPack } from './entities/credit-pack.entity';
import { User } from '../auth/user/entities/user.entity';
import { AuditService } from '../audit/audit.service';
export declare const PLANS: {
    free: {
        name: string;
        sms: number;
        whatsapp: number;
        price: number;
    };
    starter: {
        name: string;
        sms: number;
        whatsapp: number;
        price: number;
    };
    business: {
        name: string;
        sms: number;
        whatsapp: number;
        price: number;
    };
    enterprise: {
        name: string;
        sms: number;
        whatsapp: number;
        price: number;
    };
};
export declare const SMS_PACKS: {
    id: string;
    credits: number;
    price: number;
}[];
export declare const WA_PACKS: {
    id: string;
    credits: number;
    price: number;
}[];
export type Channel = 'sms' | 'whatsapp';
export declare const toCinetpayId: (uuid: string) => string;
export declare const fromCinetpayId: (s: unknown) => string | null;
export declare class BillingService {
    private subRepo;
    private packRepo;
    private userRepo;
    private dataSource;
    private httpService;
    private config;
    private auditService;
    private readonly logger;
    constructor(subRepo: Repository<Subscription>, packRepo: Repository<CreditPack>, userRepo: Repository<User>, dataSource: DataSource, httpService: HttpService, config: ConfigService, auditService: AuditService);
    getBillingInfo(userId: string): Promise<{
        plan: "free" | "starter" | "business" | "enterprise";
        planName: string;
        smsCredits: number;
        whatsappCredits: number;
        planExpiresAt: Date;
        autoRenew: boolean;
        plans: {
            free: {
                name: string;
                sms: number;
                whatsapp: number;
                price: number;
            };
            starter: {
                name: string;
                sms: number;
                whatsapp: number;
                price: number;
            };
            business: {
                name: string;
                sms: number;
                whatsapp: number;
                price: number;
            };
            enterprise: {
                name: string;
                sms: number;
                whatsapp: number;
                price: number;
            };
        };
        smsPacks: {
            id: string;
            credits: number;
            price: number;
        }[];
        waPacks: {
            id: string;
            credits: number;
            price: number;
        }[];
        history: Subscription[];
        packs: CreditPack[];
    }>;
    initiateSubscription(userId: string, plan: PlanType): Promise<{
        transactionId: string;
        paymentUrl: string;
        paymentToken: string;
    }>;
    initiateCreditPack(userId: string, packId: string): Promise<{
        transactionId: string;
        paymentUrl: string;
        paymentToken: string;
    }>;
    handleWebhook(body: any): Promise<{
        status: string;
    }>;
    verifyPending(userId: string): Promise<{
        checked: number;
        confirmed: number;
    }>;
    finalizeById(id: string): Promise<{
        status: string;
    }>;
    private finalizeSubscription;
    private finalizeCreditPack;
    private judge;
    private methodOf;
    private markFailed;
    checkAndDeductCredits(userId: string, channel: Channel, count?: number): Promise<boolean>;
    refundCredits(userId: string, channel: Channel, count?: number): Promise<void>;
    checkCreditsOnly(userId: string, channel: Channel): Promise<boolean>;
    deductCredits(userId: string, channel: Channel, count?: number): Promise<void>;
    private cinetpayConfig;
    private createCinetpayPayment;
    private checkCinetpay;
}
