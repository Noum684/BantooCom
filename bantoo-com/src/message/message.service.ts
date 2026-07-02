import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Message } from './entities/message.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) { }

  findAllByUser(userId: string) {
    return this.messageRepository.find({
      where: { campagn: { user: { id: userId } } },
      relations: ['contact', 'campagn', 'provider'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, id: string) {
    const message = await this.messageRepository.findOne({
      where: { id },
      relations: ['contact', 'campagn', 'campagn.user', 'provider'],
    });
    if (!message) throw new NotFoundException('Message introuvable');
    if (message.campagn?.user?.id !== userId) throw new ForbiddenException('Accès refusé');
    return message;
  }

  async remove(userId: string, id: string) {
    const message = await this.findOne(userId, id);
    return this.messageRepository.remove(message);
  }
}

