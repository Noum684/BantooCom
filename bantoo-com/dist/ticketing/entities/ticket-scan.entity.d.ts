export type ScanResult = 'valid' | 'already_used' | 'invalid' | 'cancelled' | 'wrong_event';
export declare class TicketScan {
    id: string;
    companyId: string;
    eventId: string | null;
    ticketId: string | null;
    code: string;
    result: ScanResult;
    scannedById: string | null;
    scannedAt: Date;
}
