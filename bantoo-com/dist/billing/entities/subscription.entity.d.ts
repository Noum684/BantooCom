import { User } from '../../auth/user/entities/user.entity';
export type PlanType = 'free' | 'starter' | 'business' | 'enterprise';
export type PaymentMethod = 'orange_money' | 'moov_money' | 'wave' | 'card';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled';
export declare class Subscription {
    id: string;
    user: User;
    userId: string;
    plan: PlanType;
    amount: number;
    currency: string;
    paymentMethod: PaymentMethod;
    cinetpayTransactionId: string;
    cinetpayPaymentToken: string;
    status: PaymentStatus;
    paidAt: Date;
    expiresAt: Date;
    autoRenew: boolean;
    createdAt: Date;
}
