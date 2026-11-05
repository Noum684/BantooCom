export declare const PAYMENT_METHODS: readonly ["cash", "orange_money", "wave", "moov_money", "card", "other"];
export declare class CreateMerchantDto {
    name: string;
    phone?: string;
    email?: string;
    commissionRate: number;
}
export declare class UpdateMerchantDto {
    name?: string;
    phone?: string;
    email?: string;
    commissionRate?: number;
    status?: 'active' | 'suspended';
}
export declare class SaleDto {
    eventId: string;
    quantity: number;
    holderName: string;
    holderPhone?: string;
    holderEmail?: string;
    merchantId?: string;
    method?: (typeof PAYMENT_METHODS)[number];
    externalRef?: string;
}
export declare class RefundDto {
    reason?: string;
}
export declare class CheckoutDto {
    quantity: number;
    buyerName: string;
    buyerPhone: string;
    buyerEmail?: string;
    ref?: string;
}
