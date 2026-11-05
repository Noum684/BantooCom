import { User } from '../../auth/user/entities/user.entity';
import { Company } from './company.entity';
export declare enum CompanyRole {
    ADMIN = "ADMIN",
    MEMBER = "MEMBER"
}
export declare class CompanyMember {
    id: string;
    companyId: string;
    userId: string;
    role: CompanyRole;
    company: Company;
    user: User;
    createdAt: Date;
}
