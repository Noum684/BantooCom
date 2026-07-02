import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../user/entities/user.entity';
import { Campagn } from '../../compagn/entities/compagn.entity';
import { Message } from '../../message/entities/message.entity';
import { Contact } from '../../contact/entities/contact.entity';
import { Template } from '../../templates/entities/templates.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(Campagn)
    private campagnRepo: Repository<Campagn>,

    @InjectRepository(Message)
    private messageRepo: Repository<Message>,

    @InjectRepository(Contact)
    private contactRepo: Repository<Contact>,

    @InjectRepository(Template)
    private templateRepo: Repository<Template>
  ) { }

  async getStats() {
    const [users, campagns, messages, contacts, templates] = await Promise.all([
      this.userRepo.count(),
      this.campagnRepo.count(),
      this.messageRepo.count(),
      this.contactRepo.count(),
      this.templateRepo.count(),
    ]);

    const messagesSent = await this.messageRepo.count({ where: { status: 'sent' } });
    const messagesPending = await this.messageRepo.count({ where: { status: 'pending' } });
    const messagesFailed = await this.messageRepo.count({ where: { status: 'failed' } });

    const campagnsSent = await this.campagnRepo.count({ where: { status: 'sent' } });
    const campagnsDraft = await this.campagnRepo.count({ where: { status: 'draft' } });
    const campagnsScheduled = await this.campagnRepo.count({ where: { status: 'scheduled' } });

    return {
      users,
      campagns,
      messages,
      contacts,
      templates,
      messagesSent,
      messagesPending,
      messagesFailed,
      campagnsSent,
      campagnsDraft,
      campagnsScheduled,
    };
  };


  async getUserStats(userId: string) {
    const [campagns, messages, contacts, templates] = await Promise.all([
      this.campagnRepo.count({ where: { user: { id: userId } } }),
      this.messageRepo.count({ where: { campagn: { user: { id: userId } } } }),
      this.contactRepo.count({ where: { user: { id: userId } } }),
      this.templateRepo.count({ where: { user: { id: userId } } }),
    ]);

    const messagesSent = await this.messageRepo.count({
      where: { campagn: { user: { id: userId } }, status: 'sent' },
    });
    const messagesPending = await this.messageRepo.count({
      where: { campagn: { user: { id: userId } }, status: 'pending' },
    });
    const messagesFailed = await this.messageRepo.count({
      where: { campagn: { user: { id: userId } }, status: 'failed' },
    });
    const campagnsSent = await this.campagnRepo.count({
      where: { user: { id: userId }, status: 'sent' },
    });
    const campagnsScheduled = await this.campagnRepo.count({
      where: { user: { id: userId }, status: 'scheduled' },
    });

    return {
      campagns,
      messages,
      contacts,
      templates,
      messagesSent,
      messagesPending,
      messagesFailed,
      campagnsSent,
      campagnsScheduled,
    };
  }
}