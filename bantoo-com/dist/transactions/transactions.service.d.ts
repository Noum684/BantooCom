import { DataSource, Repository } from 'typeorm';
import { Merchant } from './entities/merchant.entity';
import { Payment } from './entities/payment.entity';
import { Commission } from './entities/commission.entity';
import { Refund } from './entities/refund.entity';
import { CreateMerchantDto, RefundDto, SaleDto, UpdateMerchantDto } from './dto/transactions.dto';
import { Ticket } from '../ticketing/entities/ticket.entity';
import { TicketEvent } from '../ticketing/entities/ticket-event.entity';
import { CompanyScope } from '../common/company-scope.service';
import { AuditService } from '../audit/audit.service';
export declare class TransactionsService {
    private merchants;
    private payments;
    private commissions;
    private refunds;
    private tickets;
    private events;
    private dataSource;
    private scope;
    private audit;
    constructor(merchants: Repository<Merchant>, payments: Repository<Payment>, commissions: Repository<Commission>, refunds: Repository<Refund>, tickets: Repository<Ticket>, events: Repository<TicketEvent>, dataSource: DataSource, scope: CompanyScope, audit: AuditService);
    listMerchants(userId: string): Promise<{
        sales: any;
        revenue: number;
        commissionDue: number;
        id: string;
        companyId: string;
        name: string;
        phone: string | null;
        email: string | null;
        commissionRate: number;
        status: import("./entities/merchant.entity").MerchantStatus;
        createdAt: Date;
    }[]>;
    private merchantOf;
    createMerchant(userId: string, dto: CreateMerchantDto): Promise<Merchant>;
    getMerchant(userId: string, id: string): Promise<{
        sales: any;
        revenue: number;
        commissionDue: any;
        commissionPaid: any;
        recentPayments: Payment[];
        id: string;
        companyId: string;
        name: string;
        phone: string | null;
        email: string | null;
        commissionRate: number;
        status: import("./entities/merchant.entity").MerchantStatus;
        createdAt: Date;
    }>;
    updateMerchant(userId: string, id: string, dto: UpdateMerchantDto): Promise<Merchant>;
    removeMerchant(userId: string, id: string): Promise<{
        message: string;
    }>;
    sell(userId: string, dto: SaleDto): Promise<{
        payment: Payment | null;
        tickets: Ticket[];
        commission: Commission | null;
    }>;
    listPayments(userId: string, f: {
        status?: string;
        method?: string;
        merchantId?: string;
        eventId?: string;
        q?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: {
            merchantName: string | null;
            eventTitle: string | null;
            id: string;
            companyId: string;
            reference: string;
            eventId: string | null;
            merchantId: string | null;
            payerName: string | null;
            payerPhone: string | null;
            payerEmail: string | null;
            source: import("./entities/payment.entity").PaymentSource;
            amount: number;
            quantity: number;
            currency: string;
            method: import("./entities/payment.entity").PaymentMethod;
            externalRef: string | null;
            status: import("./entities/payment.entity").PaymentStatus;
            createdById: string | null;
            refundedAt: Date | null;
            createdAt: Date;
        }[];
        total: number;
        page: number;
        limit: number;
    }>;
    private filteredPayments;
    exportPaymentsCsv(userId: string, f: {
        status?: string;
        method?: string;
        merchantId?: string;
        eventId?: string;
        q?: string;
    }): Promise<string>;
    private namesOf;
    getPayment(userId: string, id: string): Promise<{
        merchantName: string | null;
        eventTitle: string | null;
        tickets: Ticket[];
        commission: Commission | null;
        refunds: Refund[];
        id: string;
        companyId: string;
        reference: string;
        eventId: string | null;
        merchantId: string | null;
        payerName: string | null;
        payerPhone: string | null;
        payerEmail: string | null;
        source: import("./entities/payment.entity").PaymentSource;
        amount: number;
        quantity: number;
        currency: string;
        method: import("./entities/payment.entity").PaymentMethod;
        externalRef: string | null;
        status: import("./entities/payment.entity").PaymentStatus;
        createdById: string | null;
        refundedAt: Date | null;
        createdAt: Date;
    }>;
    refund(userId: string, id: string, dto: RefundDto): Promise<{
        refund: Refund;
        commissionAlreadyPaid: boolean;
    }>;
    listCommissions(userId: string, f: {
        status?: string;
        merchantId?: string;
    }): Promise<{
        merchantName: string | null;
        paymentReference: string | null;
        saleAmount: number | null;
        id: string;
        companyId: string;
        merchantId: string;
        paymentId: string;
        rate: number;
        amount: number;
        status: import("./entities/commission.entity").CommissionStatus;
        paidAt: Date | null;
        createdAt: Date;
    }[]>;
    payCommission(userId: string, id: string): Promise<Commission>;
    payMerchant(userId: string, merchantId: string): Promise<{
        count: any;
        total: number;
    }>;
    listRefunds(userId: string): Promise<{
        paymentReference: string | null;
        payerName: string | null;
        id: string;
        companyId: string;
        paymentId: string;
        amount: number;
        reason: string | null;
        createdById: string | null;
        createdAt: Date;
    }[]>;
    stats(userId: string): Promise<{
        revenue: number;
        refunded: number;
        net: number;
        payments: any;
        commissionDue: any;
        commissionPaid: any;
        daily: any;
        byMethod: any;
    }>;
}
