import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { Merchant } from './entities/merchant.entity';
import { Payment } from './entities/payment.entity';
import { Commission } from './entities/commission.entity';
import { Refund } from './entities/refund.entity';
import { Ticket } from '../ticketing/entities/ticket.entity';
import { TicketEvent } from '../ticketing/entities/ticket-event.entity';
import { Company } from '../company/entities/company.entity';
import { TransactionsService } from './transactions.service';
import { OnlineSalesService } from './online-sales.service';
import { TransactionsController } from './transactions.controller';
import { PublicController } from './public.controller';
import { RateLimitGuard } from './rate-limit.guard';
import { CommonModule } from '../common/common.module';
import { CommunicationModule } from '../communication/communication.module';
import { BillingModule } from '../billing/billing.module';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Merchant, Payment, Commission, Refund, Ticket, TicketEvent, Company]),
    HttpModule,
    CommonModule,
    CommunicationModule,
    BillingModule,
    MailModule,
  ],
  controllers: [TransactionsController, PublicController],
  providers: [TransactionsService, OnlineSalesService, RateLimitGuard],
})
export class TransactionsModule {}
