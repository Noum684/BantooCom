import { Repository } from 'typeorm';
import { CompanyMember, CompanyRole } from '../company/entities/company-member.entity';
export interface Access {
    full: boolean;
    permissions: string[];
    companyId: string | null;
    companyRole: CompanyRole | null;
    roleId: string | null;
    roleName: string | null;
}
export declare class PermissionsService {
    private members;
    constructor(members: Repository<CompanyMember>);
    resolve(userId: string): Promise<Access>;
    can(userId: string, permission: string): Promise<boolean>;
}
