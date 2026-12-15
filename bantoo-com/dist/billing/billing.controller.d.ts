import { Request } from 'express';
import { BillingService } from './billing.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class BillingController {
    private billingService;
    constructor(billingService: BillingService);
    getBillingInfo(req: AuthReq): Promise<{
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
        history: import("./entities/subscription.entity").Subscription[];
        packs: import("./entities/credit-pack.entity").CreditPack[];
    }>;
    initiateSubscription(req: AuthReq, body: {
        plan: string;
    }): Promise<{
        transactionId: string;
        paymentUrl: string;
        paymentToken: string;
    }>;
    buyCreditPack(req: AuthReq, body: {
        packId: string;
    }): Promise<{
        transactionId: string;
        paymentUrl: string;
        paymentToken: string;
    }>;
    handleWebhook(body: any): Promise<{
        status: string;
    }>;
    getPlans(): {
        plans: any;
        smsPacks: any;
        waPacks: any;
    };
}
export {};
