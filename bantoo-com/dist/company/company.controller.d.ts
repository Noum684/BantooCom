import { Request } from 'express';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
type AuthRequest = Request & {
    user: {
        userId: string;
    };
};
export declare class CompanyController {
    private readonly companyService;
    constructor(companyService: CompanyService);
    getMyCompany(req: AuthRequest): Promise<{
        id: string;
        companyName: string;
        companyPhone: string;
        companyEmail: string;
        companyAddress: string;
        companyWebsite: string;
        companyLogo: string;
        role: import("./entities/company-member.entity").CompanyRole;
    }>;
    create(req: AuthRequest, body: CreateCompanyDto): Promise<import("./entities/company.entity").Company>;
    updateMyCompany(req: AuthRequest, body: UpdateCompanyDto): Promise<{
        message: string;
        company: {
            id: string;
            companyName: string;
            companyPhone: string;
            companyEmail: string;
            companyAddress: string;
            companyWebsite: string;
            companyLogo: string;
            role: import("./entities/company-member.entity").CompanyRole;
        };
    }>;
}
export {};
