import { OnlineSalesService } from './online-sales.service';
import { CheckoutDto } from './dto/transactions.dto';
export declare class PublicController {
    private readonly online;
    constructor(online: OnlineSalesService);
    event(id: string): Promise<{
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
    checkout(id: string, dto: CheckoutDto): Promise<{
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
    webhook(body: any): Promise<{
        status: string;
    }>;
    ping(): {
        status: string;
    };
}
