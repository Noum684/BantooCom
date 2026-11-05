import { Repository, DataSource, EntityManager } from 'typeorm';
import { Company } from './entities/company.entity';
import { CompanyMember, CompanyRole } from './entities/company-member.entity';
export declare class CompanyService {
    private readonly dataSource;
    private readonly companyRepo;
    private readonly memberRepo;
    constructor(dataSource: DataSource, companyRepo: Repository<Company>, memberRepo: Repository<CompanyMember>);
    createCompany(userId: string, data: {
        name: string;
        phone?: string;
        email?: string;
        address?: string;
        website?: string;
        logoUrl?: string;
    }, manager?: EntityManager): Promise<Company>;
    requireAdmin(companyId: string, userId: string): Promise<CompanyMember>;
    getMyCompany(userId: string): Promise<{
        id: string;
        companyName: string;
        companyPhone: string;
        companyEmail: string;
        companyAddress: string;
        companyWebsite: string;
        companyLogo: string;
        role: CompanyRole;
    }>;
    updateMyCompany(userId: string, data: {
        name?: string;
        companyName?: string;
        companyPhone?: string;
        companyEmail?: string;
        companyAddress?: string;
        companyWebsite?: string;
        companyLogo?: string;
    }): Promise<{
        message: string;
        company: {
            id: string;
            companyName: string;
            companyPhone: string;
            companyEmail: string;
            companyAddress: string;
            companyWebsite: string;
            companyLogo: string;
            role: CompanyRole;
        };
    }>;
}
