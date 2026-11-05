import { TicketEvent } from './ticket-event.entity';
export type TicketStatus = 'reserved' | 'valid' | 'used' | 'cancelled' | 'refunded';
export declare class Ticket {
    id: string;
    companyId: string;
    eventId: string;
    event: TicketEvent;
    code: string;
    holderName: string;
    holderPhone: string | null;
    holderEmail: string | null;
    price: number;
    status: TicketStatus;
    merchantId: string | null;
    paymentId: string | null;
    usedAt: Date | null;
    reservedUntil: Date | null;
    createdAt: Date;
}
