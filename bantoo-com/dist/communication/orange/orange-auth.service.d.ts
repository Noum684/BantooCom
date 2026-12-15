import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
export declare class OrangeAuthService {
    private config;
    private http;
    private readonly logger;
    private cached;
    private inflight;
    constructor(config: ConfigService, http: HttpService);
    private basicHeader;
    isConfigured(): boolean;
    getToken(force?: boolean): Promise<string>;
    invalidate(usedToken?: string): void;
    private fetchToken;
    status(refresh?: boolean): Promise<{
        configured: boolean;
        ok: boolean;
        expiresInSeconds: number | null;
        error?: undefined;
    } | {
        configured: boolean;
        ok: boolean;
        error: any;
        expiresInSeconds?: undefined;
    }>;
}
