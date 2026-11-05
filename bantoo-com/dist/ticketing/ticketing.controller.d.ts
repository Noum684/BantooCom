import { Request } from 'express';
import { TicketingService } from './ticketing.service';
import { CreateEventDto, ScanDto, SendTicketDto, UpdateEventDto } from './dto/ticketing.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class TicketingController {
    private readonly service;
    constructor(service: TicketingService);
    listEvents(req: AuthReq, status?: string): Promise<{
        sold: number;
        used: number;
        reserved: number;
        remaining: number | null;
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
        status: import("./entities/ticket-event.entity").EventStatus;
        createdById: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    createEvent(req: AuthReq, dto: CreateEventDto): Promise<import("./entities/ticket-event.entity").TicketEvent>;
    getEvent(req: AuthReq, id: string): Promise<{
        sold: any;
        used: any;
        reserved: any;
        remaining: number | null;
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
        status: import("./entities/ticket-event.entity").EventStatus;
        createdById: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateEvent(req: AuthReq, id: string, dto: UpdateEventDto): Promise<import("./entities/ticket-event.entity").TicketEvent>;
    deleteEvent(req: AuthReq, id: string): Promise<{
        message: string;
    }>;
    listTickets(req: AuthReq, eventId?: string, status?: string, q?: string, page?: string, limit?: string): Promise<{
        items: import("./entities/ticket.entity").Ticket[];
        total: number;
        page: number;
        limit: number;
    }>;
    getTicket(req: AuthReq, id: string): Promise<{
        scans: import("./entities/ticket-scan.entity").TicketScan[];
        id: string;
        companyId: string;
        eventId: string;
        event: import("./entities/ticket-event.entity").TicketEvent;
        code: string;
        holderName: string;
        holderPhone: string | null;
        holderEmail: string | null;
        price: number;
        status: import("./entities/ticket.entity").TicketStatus;
        merchantId: string | null;
        paymentId: string | null;
        usedAt: Date | null;
        reservedUntil: Date | null;
        createdAt: Date;
    }>;
    cancelTicket(req: AuthReq, id: string): Promise<import("./entities/ticket.entity").Ticket>;
    sendTicket(req: AuthReq, id: string, dto: SendTicketDto): Promise<{
        success: boolean;
    }>;
    scan(req: AuthReq, dto: ScanDto): Promise<{
        result: import("./entities/ticket-scan.entity").ScanResult;
        scan: import("./entities/ticket-scan.entity").TicketScan;
        ticket: import("./entities/ticket.entity").Ticket | null;
    }>;
    listScans(req: AuthReq, eventId?: string, result?: string, limit?: string): Promise<{
        holderName: string | null;
        id: string;
        companyId: string;
        eventId: string | null;
        ticketId: string | null;
        code: string;
        result: import("./entities/ticket-scan.entity").ScanResult;
        scannedById: string | null;
        scannedAt: Date;
    }[]>;
    stats(req: AuthReq, eventId?: string): Promise<{
        sold: any;
        used: any;
        voided: any;
        revenue: number;
        attendance: number;
        daily: any;
        scans: {
            [k: string]: any;
        };
        topEvents: {
            id: string;
            title: string;
            status: import("./entities/ticket-event.entity").EventStatus;
            sold: number;
            used: number;
            capacity: number;
            startsAt: Date;
        }[];
    }>;
}
export {};
