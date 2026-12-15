import { Request } from 'express';
import { CommunicationService } from './communication.service';
import { BillingService } from '../billing/billing.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class SendMessageDto {
    phone: string;
    message: string;
}
export declare class CommunicationController {
    private readonly service;
    private readonly billingService;
    constructor(service: CommunicationService, billingService: BillingService);
    sendSms(body: SendMessageDto, req: AuthReq): Promise<{
        success: boolean;
        messageId: string | undefined;
        provider: string;
        senderName: string | undefined;
    }>;
    sendWhatsApp(body: SendMessageDto, req: AuthReq): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    }>;
}
export {};
