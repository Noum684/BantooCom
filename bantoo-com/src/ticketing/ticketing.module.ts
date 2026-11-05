import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketEvent } from './entities/ticket-event.entity';
import { Ticket } from './entities/ticket.entity';
import { TicketScan } from './entities/ticket-scan.entity';
import { TicketingService } from './ticketing.service';
import { TicketingController } from './ticketing.controller';
import { CommonModule } from '../common/common.module';
import { CommunicationModule } from '../communication/communication.module';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TicketEvent, Ticket, TicketScan]),
    CommonModule,
    CommunicationModule,
    BillingModule,
  ],
  controllers: [TicketingController],
  providers: [TicketingService],
  exports: [TicketingService],
})
export class TicketingModule {}
