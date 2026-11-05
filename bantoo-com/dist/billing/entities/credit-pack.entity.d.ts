import { User } from '../../auth/user/entities/user.entity';
export declare class CreditPack {
    id: string;
    user: User;
    userId: string;
    type: 'sms' | 'whatsapp';
    credits: number;
    amount: number;
    cinetpayTransactionId: string;
    cinetpayPaymentToken: string;
    status: 'pending' | 'paid' | 'failed';
    paidAt: Date;
    createdAt: Date;
}
