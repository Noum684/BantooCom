import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from '../user/entities/user.entity';
import { Campagn } from '../../compagn/entities/compagn.entity';
import { Message } from '../../message/entities/message.entity';
import { Contact } from '../../contact/entities/contact.entity';
import { Template } from '../../templates/entities/templates.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Campagn, Message, Contact, Template])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}