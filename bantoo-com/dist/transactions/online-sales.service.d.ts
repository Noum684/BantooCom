import { DataSource, Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Payment } from './entities/payment.entity';
import { Merchant } from './entities/merchant.entity';
import { CheckoutDto } from './dto/transactions.dto';
import { Ticket } from '../ticketing/entities/ticket.entity';
import { TicketEvent } from '../ticketing/entities/ticket-event.entity';
import { Company } from '../company/entities/company.entity';
import { CompanyScope } from '../common/company-scope.service';
import { CommunicationService } from '../communication/communication.service';
import { BillingService } from '../billing/billing.service';
import { MailService } from '../mail/mail.service';
export declare class OnlineSalesService {
    private payments;
    private tickets;
    private events;
    private merchants;
    private companies;
    private dataSource;
    private http;
    private config;
    private communication;
    private billing;
    private mail;
    private scope;
    private readonly logger;
    constructor(payments: Repository<Payment>, tickets: Repository<Ticket>, events: Repository<TicketEvent>, merchants: Repository<Merchant>, companies: Repository<Company>, dataSource: DataSource, http: HttpService, config: ConfigService, communication: CommunicationService, billing: BillingService, mail: MailService, scope: CompanyScope);
    publicEvent(id: string): Promise<{
        id: string;
        title: string;
        description: string | null;
        venue: string | null;
        startsAt: Date;
        endsAt: Date | null;
        price: number;
        currency: string;
        remaining: number | null;
        soldOut: boolean;
        over: boolean;
        companyName: string | null;
    }>;
    checkout(eventId: string, dto: CheckoutDto): Promise<{
        orderId: string;
        paymentUrl: string | null;
    }>;
    order(id: string): Promise<{
        id: string;
        reference: string;
        status: import("./entities/payment.entity").PaymentStatus;
        amount: number;
        currency: string;
        quantity: number;
        buyerName: string | null;
        event: {
            id: string;
            title: string;
            venue: string | null;
            startsAt: Date;
        } | null;
        tickets: {
            code: string;
            holderName: string;
            status: import("../ticketing/entities/ticket.entity").TicketStatus;
        }[];
        expiresAt: Date | null;
    }>;
    handleWebhook(body: any): Promise<{
        status: string;
    }>;
    verifyPayment(userId: string, id: string): Promise<{
        status: import("./entities/payment.entity").PaymentStatus;
        checked: boolean;
    }>;
    private finalize;
    private markFailed;
    private sweepStale;
    private deliver;
    private cinetpayConfig;
    private initCinetpay;
    private checkCinetpay;
}
