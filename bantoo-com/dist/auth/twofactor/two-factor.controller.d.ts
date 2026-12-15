import { Request } from 'express';
import { TwoFactorService } from './two-factor.service';
import { CodeDto, DisableTwoFactorDto } from './dto/two-factor.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class TwoFactorController {
    private readonly service;
    constructor(service: TwoFactorService);
    status(req: AuthReq): Promise<{
        enabled: boolean;
        backupCodesLeft: number;
    }>;
    setup(req: AuthReq): Promise<{
        secret: string;
        otpauthUrl: string;
    }>;
    enable(req: AuthReq, dto: CodeDto): Promise<{
        enabled: boolean;
        backupCodes: string[];
    }>;
    disable(req: AuthReq, dto: DisableTwoFactorDto): Promise<{
        enabled: boolean;
    }>;
    backupCodes(req: AuthReq, dto: CodeDto): Promise<{
        backupCodes: string[];
    }>;
}
export {};
