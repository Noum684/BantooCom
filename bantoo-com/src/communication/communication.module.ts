import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CommunicationController } from './communication.controller';
import { CommunicationService } from './communication.service';
import { OrangeAuthService } from './orange/orange-auth.service';
import { OrangeSmsService } from './orange/orange-sms.service';
import { OrangeAdminController } from './orange/orange-admin.controller';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [HttpModule, BillingModule],
  controllers: [CommunicationController, OrangeAdminController],
  providers: [CommunicationService, OrangeAuthService, OrangeSmsService],
  exports: [CommunicationService, OrangeAuthService, OrangeSmsService],
})
export class CommunicationModule { }
