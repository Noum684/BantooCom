import { Repository } from 'typeorm';
import { TicketEvent } from './entities/ticket-event.entity';
import { Ticket } from './entities/ticket.entity';
import { ScanResult, TicketScan } from './entities/ticket-scan.entity';
import { CreateEventDto, ScanDto, UpdateEventDto } from './dto/ticketing.dto';
import { CompanyScope } from '../common/company-scope.service';
import { CommunicationService } from '../communication/communication.service';
import { BillingService } from '../billing/billing.service';
import { AuditService } from '../audit/audit.service';
export declare class TicketingService {
    private events;
    private tickets;
    private scans;
    private scope;
    private communication;
    private billing;
    private audit;
    constructor(events: Repository<TicketEvent>, tickets: Repository<Ticket>, scans: Repository<TicketScan>, scope: CompanyScope, communication: CommunicationService, billing: BillingService, audit: AuditService);
    listEvents(userId: string, status?: string): Promise<{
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
    private eventOf;
    getEvent(userId: string, id: string): Promise<{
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
    private checkDates;
    createEvent(userId: string, dto: CreateEventDto): Promise<TicketEvent>;
    updateEvent(userId: string, id: string, dto: UpdateEventDto): Promise<TicketEvent>;
    deleteEvent(userId: string, id: string): Promise<{
        message: string;
    }>;
    listTickets(userId: string, f: {
        eventId?: string;
        status?: string;
        q?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: Ticket[];
        total: number;
        page: number;
        limit: number;
    }>;
    private ticketOf;
    getTicket(userId: string, id: string): Promise<{
        scans: TicketScan[];
        id: string;
        companyId: string;
        eventId: string;
        event: TicketEvent;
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
    cancelTicket(userId: string, id: string): Promise<Ticket>;
    sendTicket(userId: string, id: string, channel: 'sms' | 'whatsapp'): Promise<{
        success: boolean;
    }>;
    scan(userId: string, dto: ScanDto): Promise<{
        result: ScanResult;
        scan: TicketScan;
        ticket: Ticket | null;
    }>;
    listScans(userId: string, f: {
        eventId?: string;
        result?: string;
        limit?: number;
    }): Promise<{
        holderName: string | null;
        id: string;
        companyId: string;
        eventId: string | null;
        ticketId: string | null;
        code: string;
        result: ScanResult;
        scannedById: string | null;
        scannedAt: Date;
    }[]>;
    stats(userId: string, eventId?: string): Promise<{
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
