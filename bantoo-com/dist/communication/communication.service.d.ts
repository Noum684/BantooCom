import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { OrangeSmsService } from './orange/orange-sms.service';
export declare class CommunicationService {
    private config;
    private httpService;
    private orangeSms;
    private readonly logger;
    constructor(config: ConfigService, httpService: HttpService, orangeSms: OrangeSmsService);
    sendSms(phone: string, message: string, senderName?: string): Promise<{
        success: boolean;
        messageId: string | undefined;
        provider: string;
        senderName: string | undefined;
    }>;
    sendPlatformSms(phone: string, message: string): Promise<{
        success: boolean;
        messageId: string | undefined;
        provider: string;
        senderName: string | undefined;
    }>;
    sendWhatsApp(phone: string, message: string): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    }>;
    sendCampaignMessage(channel: 'sms' | 'whatsapp', phone: string, message: string, senderName?: string): Promise<{
        success: boolean;
        messageId: any;
        provider: string;
    } | {
        success: boolean;
        error: any;
        phone: string;
    }>;
}
