import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
export declare class CommunicationService {
    private config;
    private httpService;
    constructor(config: ConfigService, httpService: HttpService);
    sendSms(phone: string, message: string): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    }>;
    sendWhatsApp(phone: string, message: string): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    }>;
    sendCampaignMessage(channel: 'sms' | 'whatsapp', phone: string, message: string): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    } | {
        success: boolean;
        error: any;
        phone: string;
    }>;
}
