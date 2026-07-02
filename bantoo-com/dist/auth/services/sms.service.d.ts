export declare class SmsService {
    sendSms(user: any, phone: string, message: string): Promise<{
        status: string;
        provider: string;
        phone: string;
        message: string;
        date: Date;
    }>;
}
