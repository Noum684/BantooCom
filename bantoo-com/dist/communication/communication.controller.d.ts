import { CommunicationService } from './communication.service';
import { BillingService } from '../billing/billing.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class CommunicationController {
    private readonly service;
    private readonly billingService;
    constructor(service: CommunicationService, billingService: BillingService);
    sendSms(body: {
        phone: string;
        message: string;
    }, req: AuthReq): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    }>;
    sendWhatsApp(body: {
        phone: string;
        message: string;
    }, req: AuthReq): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    }>;
}
export {};
