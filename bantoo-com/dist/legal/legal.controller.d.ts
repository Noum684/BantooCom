import { Request } from 'express';
import { LegalService } from './legal.service';
import { AcceptConsentDto } from './dto/accept-consent.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class LegalController {
    private readonly legal;
    constructor(legal: LegalService);
    status(req: AuthReq): Promise<{
        version: string;
        accepted: boolean;
        acceptedAt: Date | null;
    }>;
    accept(req: AuthReq, dto: AcceptConsentDto): Promise<{
        version: string;
        accepted: boolean;
        acceptedAt: Date | null;
    }>;
}
export {};
