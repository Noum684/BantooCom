import { Repository } from 'typeorm';
import { CompanyMember } from '../company/entities/company-member.entity';
export declare class CompanyScope {
    private readonly members;
    constructor(members: Repository<CompanyMember>);
    membership(userId: string): Promise<CompanyMember>;
    companyId(userId: string): Promise<string>;
    requireAdmin(userId: string): Promise<CompanyMember>;
}
