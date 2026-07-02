import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campagn } from './entities/compagn.entity';
import { Message } from '../message/entities/message.entity';
import { Contact } from '../contact/entities/contact.entity';
import { CampagnsService } from './compagn.service';
import { CampagnsController } from './compagn.controller';
import { GroupEntity } from '../group/entities/group.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Campagn, Message, Contact, GroupEntity])],
  controllers: [CampagnsController],
  providers: [CampagnsService],
  exports: [CampagnsService],
})
export class CompagnModule {}
