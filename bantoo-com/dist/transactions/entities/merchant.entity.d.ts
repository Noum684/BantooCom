export type MerchantStatus = 'active' | 'suspended';
export declare class Merchant {
    id: string;
    companyId: string;
    name: string;
    phone: string | null;
    email: string | null;
    commissionRate: number;
    status: MerchantStatus;
    createdAt: Date;
}
