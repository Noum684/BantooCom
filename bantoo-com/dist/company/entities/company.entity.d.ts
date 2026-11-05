import { CompanyMember } from './company-member.entity';
export declare class Company {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    address: string | null;
    website: string | null;
    logoUrl: string | null;
    members: CompanyMember[];
    createdAt: Date;
    updatedAt: Date;
}
