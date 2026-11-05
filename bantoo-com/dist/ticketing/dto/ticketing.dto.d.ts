export declare const EVENT_STATUSES: readonly ["draft", "published", "closed", "cancelled"];
export declare class CreateEventDto {
    title: string;
    description?: string;
    venue?: string;
    startsAt: string;
    endsAt?: string;
    capacity?: number;
    price?: number;
    status?: (typeof EVENT_STATUSES)[number];
}
export declare class UpdateEventDto {
    title?: string;
    description?: string;
    venue?: string;
    startsAt?: string;
    endsAt?: string;
    capacity?: number;
    price?: number;
    status?: (typeof EVENT_STATUSES)[number];
}
export declare class ScanDto {
    code: string;
    eventId?: string;
}
export declare class SendTicketDto {
    channel: 'sms' | 'whatsapp';
}
