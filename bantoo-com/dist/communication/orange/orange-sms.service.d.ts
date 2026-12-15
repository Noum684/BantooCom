import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { OrangeAuthService } from './orange-auth.service';
export declare const SENDER_NAME_RE: RegExp;
export declare class OrangeSmsService {
    private config;
    private http;
    private auth;
    private readonly logger;
    constructor(config: ConfigService, http: HttpService, auth: OrangeAuthService);
    private sender;
    send(to: string, message: string, opts?: {
        senderName?: string;
    }): Promise<{
        messageId: string | undefined;
        senderName: string | undefined;
        to: string;
    }>;
    private toHttpException;
    contracts(): Promise<any[] | null>;
}
