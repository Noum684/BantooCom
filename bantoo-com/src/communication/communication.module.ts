import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CommunicationController } from './communication.controller';
import { CommunicationService } from './communication.service';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [HttpModule, BillingModule],
  controllers: [CommunicationController],
  providers: [CommunicationService],
  exports: [CommunicationService],
})
export class CommunicationModule {}