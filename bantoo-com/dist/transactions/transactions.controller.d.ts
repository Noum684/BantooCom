import { Request, Response } from 'express';
import { TransactionsService } from './transactions.service';
import { OnlineSalesService } from './online-sales.service';
import { CreateMerchantDto, RefundDto, SaleDto, UpdateMerchantDto } from './dto/transactions.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class TransactionsController {
    private readonly service;
    private readonly online;
    constructor(service: TransactionsService, online: OnlineSalesService);
    listMerchants(req: AuthReq): Promise<{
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
    createMerchant(req: AuthReq, dto: CreateMerchantDto): Promise<import("./entities/merchant.entity").Merchant>;
    getMerchant(req: AuthReq, id: string): Promise<{
        sales: any;
        revenue: number;
        commissionDue: any;
        commissionPaid: any;
        recentPayments: import("./entities/payment.entity").Payment[];
        id: string;
        companyId: string;
        name: string;
        phone: string | null;
        email: string | null;
        commissionRate: number;
        status: import("./entities/merchant.entity").MerchantStatus;
        createdAt: Date;
    }>;
    updateMerchant(req: AuthReq, id: string, dto: UpdateMerchantDto): Promise<import("./entities/merchant.entity").Merchant>;
    removeMerchant(req: AuthReq, id: string): Promise<{
        message: string;
    }>;
    sell(req: AuthReq, dto: SaleDto): Promise<{
        payment: import("./entities/payment.entity").Payment | null;
        tickets: import("../ticketing/entities/ticket.entity").Ticket[];
        commission: import("./entities/commission.entity").Commission | null;
    }>;
    listPayments(req: AuthReq, status?: string, method?: string, merchantId?: string, eventId?: string, q?: string, page?: string, limit?: string): Promise<{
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
    exportPayments(req: AuthReq, res: Response, status?: string, method?: string, merchantId?: string, eventId?: string, q?: string): Promise<void>;
    getPayment(req: AuthReq, id: string): Promise<{
        merchantName: string | null;
        eventTitle: string | null;
        tickets: import("../ticketing/entities/ticket.entity").Ticket[];
        commission: import("./entities/commission.entity").Commission | null;
        refunds: import("./entities/refund.entity").Refund[];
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
    verify(req: AuthReq, id: string): Promise<{
        status: import("./entities/payment.entity").PaymentStatus;
        checked: boolean;
    }>;
    refund(req: AuthReq, id: string, dto: RefundDto): Promise<{
        refund: import("./entities/refund.entity").Refund;
        commissionAlreadyPaid: boolean;
    }>;
    listCommissions(req: AuthReq, status?: string, merchantId?: string): Promise<{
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
    payCommission(req: AuthReq, id: string): Promise<import("./entities/commission.entity").Commission>;
    payMerchant(req: AuthReq, merchantId: string): Promise<{
        count: any;
        total: number;
    }>;
    listRefunds(req: AuthReq): Promise<{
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
    stats(req: AuthReq): Promise<{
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
export {};
