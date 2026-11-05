import { ConsentOrigin, Contact } from './entities/contact.entity';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
export declare class ContactService {
    private contactRepository;
    private audiService;
    constructor(contactRepository: Repository<Contact>, audiService: AuditService);
    private normalizePhone;
    private safeDate;
    create(userId: string, data: {
        name: string;
        phone: string;
        email?: string;
        hasConsent?: boolean;
        consentOrigin?: string;
        consentNote?: string;
        tags?: string[];
        customFields?: Record<string, any>;
    }): Promise<Contact>;
    findAll(userId: string, filters?: {
        search?: string;
        hasConsent?: boolean;
        optedOut?: boolean;
        tags?: string[];
    }): Promise<Contact[]>;
    findOne(userId: string, id: string): Promise<Contact>;
    update(userId: string, id: string, data: Partial<Contact>): Promise<Contact>;
    remove(userId: string, id: string): Promise<Contact>;
    optOut(userId: string, id: string, reason?: string): Promise<{
        message: string;
    }>;
    createBulk(userId: string, contacts: Array<{
        name?: string;
        phone: string;
        email?: string;
        hasConsent?: boolean;
        consentOrigin?: ConsentOrigin;
    }>): Promise<{
        created: number;
        skipped: number;
        total: number;
        errors: string[];
    }>;
    findReachable(userId: string): Promise<Contact[]>;
    consentStats(userId: string): Promise<{
        total: number;
        consented: number;
        optedOut: number;
        noConsent: number;
        reachable: number;
    }>;
}
