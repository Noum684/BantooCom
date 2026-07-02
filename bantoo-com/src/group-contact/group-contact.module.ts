import { Module } from '@nestjs/common';
import { GroupContactService } from './group-contact.service';
import { GroupContactController } from './group-contact.controller';
import { Contact } from '../contact/entities/contact.entity';
import { GroupEntity } from '../group/entities/group.entity';
import { GroupContactEntity } from './entities/group-contact.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([GroupContactEntity, GroupEntity, Contact])],
  providers: [GroupContactService],
  controllers: [GroupContactController]
})
export class GroupContactModule {}
