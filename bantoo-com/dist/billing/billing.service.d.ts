import { Repository } from 'typeorm';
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
export declare class BillingService {
    private subRepo;
    private packRepo;
    private userRepo;
    private httpService;
    private config;
    private auditService;
    private readonly logger;
    constructor(subRepo: Repository<Subscription>, packRepo: Repository<CreditPack>, userRepo: Repository<User>, httpService: HttpService, config: ConfigService, auditService: AuditService);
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
    }>;
    initiateSubscription(userId: string, plan: PlanType): Promise<{
        transactionId: string;
        paymentUrl: any;
        paymentToken: any;
    }>;
    initiateCreditPack(userId: string, packId: string): Promise<{
        transactionId: string;
        paymentUrl: any;
        paymentToken: any;
    }>;
    handleWebhook(body: any): Promise<{
        status: string;
    }>;
    private confirmSubscription;
    private confirmCreditPack;
    checkAndDeductCredits(userId: string, channel: 'sms' | 'whatsapp', count?: number): Promise<boolean>;
    private createCinetpayPayment;
    private verifyCinetpayPayment;
    checkCreditsOnly(userId: string, channel: 'sms' | 'whatsapp'): Promise<boolean>;
    deductCredits(userId: string, channel: 'sms' | 'whatsapp', count?: number): Promise<void>;
}
