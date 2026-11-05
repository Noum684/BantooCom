export type PaymentMethod = 'cash' | 'orange_money' | 'wave' | 'moov_money' | 'card' | 'cinetpay' | 'other';
export type PaymentStatus = 'pending' | 'succeeded' | 'refunded' | 'failed';
export type PaymentSource = 'manual' | 'online';
export declare class Payment {
    id: string;
    companyId: string;
    reference: string;
    eventId: string | null;
    merchantId: string | null;
    payerName: string | null;
    payerPhone: string | null;
    payerEmail: string | null;
    source: PaymentSource;
    amount: number;
    quantity: number;
    currency: string;
    method: PaymentMethod;
    externalRef: string | null;
    status: PaymentStatus;
    createdById: string | null;
    refundedAt: Date | null;
    createdAt: Date;
}
