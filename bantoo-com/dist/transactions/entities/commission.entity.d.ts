export type CommissionStatus = 'due' | 'paid' | 'cancelled';
export declare class Commission {
    id: string;
    companyId: string;
    merchantId: string;
    paymentId: string;
    rate: number;
    amount: number;
    status: CommissionStatus;
    paidAt: Date | null;
    createdAt: Date;
}
