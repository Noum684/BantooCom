export declare class WhatsAppService {
    sendMessage(user: any, phone: string, message: string): Promise<{
        status: string;
        provider: string;
        phone: string;
        message: string;
        date: Date;
    }>;
}
