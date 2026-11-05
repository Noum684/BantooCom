import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-conact.dto';
type AuthReq = Request & {
    user: {
        userId: string;
        sub: string;
    };
};
export declare class ContactController {
    private contactService;
    constructor(contactService: ContactService);
    findAll(req: AuthReq, search?: string, hasConsent?: string, optedOut?: string): Promise<import("./entities/contact.entity").Contact[]>;
    consentStats(req: AuthReq): Promise<{
        total: number;
        consented: number;
        optedOut: number;
        noConsent: number;
        reachable: number;
    }> | {
        total: number;
        consented: number;
        optedOut: number;
        noConsent: number;
        reachable: number;
    };
    findOne(req: AuthReq, id: string): Promise<import("./entities/contact.entity").Contact>;
    create(req: AuthReq, body: CreateContactDto): Promise<import("./entities/contact.entity").Contact>;
    createBulk(req: AuthReq, body: any[]): Promise<{
        created: number;
        skipped: number;
        total: number;
        errors: string[];
    }>;
    optOut(req: AuthReq, id: string, body: {
        reason?: string;
    }): Promise<{
        message: string;
    }>;
    update(req: AuthReq, id: string, body: any): Promise<import("./entities/contact.entity").Contact>;
    remove(req: AuthReq, id: string): Promise<import("./entities/contact.entity").Contact>;
}
export {};
