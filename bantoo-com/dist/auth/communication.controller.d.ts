import { SmsService } from './services/sms.service';
import { WhatsAppService } from './services/whatsApp.service';
export declare class CommunicationController {
    private smsService;
    private waService;
    constructor(smsService: SmsService, waService: WhatsAppService);
    sendSms(req: any, body: any): Promise<{
        status: string;
        provider: string;
        phone: string;
        message: string;
        date: Date;
    }>;
    sendWhatsApp(req: any, body: any): Promise<{
        status: string;
        provider: string;
        phone: string;
        message: string;
        date: Date;
    }>;
}
