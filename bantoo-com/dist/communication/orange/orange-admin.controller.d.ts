import { OrangeAuthService } from './orange-auth.service';
import { OrangeSmsService } from './orange-sms.service';
export declare class OrangeAdminController {
    private auth;
    private sms;
    constructor(auth: OrangeAuthService, sms: OrangeSmsService);
    status(): Promise<{
        contracts: any[] | null;
        configured: boolean;
        ok: boolean;
        expiresInSeconds: number | null;
        error?: undefined;
    } | {
        contracts: any[] | null;
        configured: boolean;
        ok: boolean;
        error: any;
        expiresInSeconds?: undefined;
    }>;
    refresh(): Promise<{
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
