import { User } from '../../auth/user/entities/user.entity';
import { Company } from './company.entity';
import { Role } from '../../roles/entities/roles.entity';
export declare enum CompanyRole {
    ADMIN = "ADMIN",
    MEMBER = "MEMBER"
}
export declare class CompanyMember {
    id: string;
    companyId: string;
    userId: string;
    role: CompanyRole;
    roleId: string | null;
    customRole: Role | null;
    company: Company;
    user: User;
    createdAt: Date;
}
