import { Repository } from 'typeorm';
import { UserConsent } from './entities/user-consent.entity';
import { AcceptConsentDto } from './dto/accept-consent.dto';
export declare class LegalService {
    private repo;
    constructor(repo: Repository<UserConsent>);
    status(userId: string): Promise<{
        version: string;
        accepted: boolean;
        acceptedAt: Date | null;
    }>;
    accept(userId: string, dto: AcceptConsentDto, ip?: string, userAgent?: string): Promise<{
        version: string;
        accepted: boolean;
        acceptedAt: Date | null;
    }>;
}
