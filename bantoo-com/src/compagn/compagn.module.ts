import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campagn } from './entities/compagn.entity';
import { Message } from '../message/entities/message.entity';
import { Contact } from '../contact/entities/contact.entity';
import { CampagnsService } from './compagn.service';
import { CampagnsController } from './compagn.controller';
import { GroupEntity } from '../group/entities/group.entity';
import { CommunicationModule } from '../communication/communication.module';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [TypeOrmModule.forFeature([Campagn, Message, Contact, GroupEntity]), CommunicationModule, BillingModule],
  controllers: [CampagnsController],
  providers: [CampagnsService],
  exports: [CampagnsService],
})
export class CompagnModule {}
