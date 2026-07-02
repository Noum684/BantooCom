import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Contact } from './entities/contact.entity';
import { Repository } from 'typeorm';
import { CreateContactDto } from './dto/create-conact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(Contact)
    private contactRepository: Repository<Contact>,
  ) {}

  create(userId: string, data: CreateContactDto) {
    const contact = this.contactRepository.create({
      ...data,
      user: { id: userId } as any,
    });
    return this.contactRepository.save(contact);
  }

  findAllByUser(userId: string) {
    return this.contactRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, id: string) {
    const contact = await this.contactRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!contact) throw new NotFoundException('Contact introuvable');
    if (contact.user.id !== userId) throw new ForbiddenException('Accès refusé');
    return contact;
  }

  async update(userId: string, id: string, data: UpdateContactDto) {
    const contact = await this.findOne(userId, id);
    Object.assign(contact, data);
    return this.contactRepository.save(contact);
  }

  async remove(userId: string, id: string) {
    const contact = await this.findOne(userId, id);
    return this.contactRepository.remove(contact);
  }
}