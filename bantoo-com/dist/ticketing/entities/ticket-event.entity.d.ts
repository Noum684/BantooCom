export type EventStatus = 'draft' | 'published' | 'closed' | 'cancelled';
export declare class TicketEvent {
    id: string;
    companyId: string;
    title: string;
    description: string | null;
    venue: string | null;
    startsAt: Date;
    endsAt: Date | null;
    capacity: number;
    price: number;
    currency: string;
    status: EventStatus;
    createdById: string | null;
    createdAt: Date;
    updatedAt: Date;
}
