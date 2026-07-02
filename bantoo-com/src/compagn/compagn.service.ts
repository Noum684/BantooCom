import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campagn } from './entities/compagn.entity';
import { Message } from '../message/entities/message.entity';
import { Contact } from '../contact/entities/contact.entity';
import { CreateCampagnDto } from './dto/create-campagn.dto';
import { UpdateCampagnDto } from './dto/update-campagn.dto';
import { GroupEntity } from '../group/entities/group.entity';

@Injectable()
export class CampagnsService {
  constructor(
    @InjectRepository(Campagn)
    private campagnRepo: Repository<Campagn>,

    @InjectRepository(Message)
    private messageRepo: Repository<Message>,

    @InjectRepository(Contact)
    private contactRepo: Repository<Contact>,

    @InjectRepository(GroupEntity) 
    private groupRepo: Repository<GroupEntity>,
  ) { }

  async create(userId: string, dto: CreateCampagnDto) {
    const campagn = this.campagnRepo.create({
      user: { id: userId } as any,
      name: dto.name,
      type: dto.type,
      message: dto.message,
      template: dto.templateId ? ({ id: dto.templateId } as any) : undefined,
      group: dto.groupId ? ({ id: dto.groupId } as any) : undefined,
      status: 'draft',
    });
    return this.campagnRepo.save(campagn);
  }

  findAllByUser(userId: string) {
    return this.campagnRepo.find({
      where: { user: { id: userId } },
      relations: ['template', 'messages','group'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, id: string) {
    const campagn = await this.campagnRepo.findOne({
      where: { id },
      relations: ['user', 'template', 'messages', 'messages.contact', 'group'],
    });
    if (!campagn) throw new NotFoundException('Campagne introuvable');
    if (campagn.user.id !== userId) throw new ForbiddenException('Accès refusé');
    return campagn;
  }

  async update(userId: string, id: string, dto: UpdateCampagnDto) {
    const campagn = await this.findOne(userId, id);
    if (dto.groupId !== undefined) {
      (campagn as any).group = dto.groupId ? { id: dto.groupId } : null;
    }
    Object.assign(campagn, { ...dto, groupId: undefined });
    return this.campagnRepo.save(campagn);
  }

  async remove(userId: string, id: string) {
    const campagn = await this.findOne(userId, id);
    return this.campagnRepo.remove(campagn);
  }

  async sendCampagn(userId: string, campagnId: string) {
    const campagn = await this.findOne(userId, campagnId);
    if (!campagn.template) throw new BadRequestException('Aucun template associé à cette campagne');

    let contacts: Contact[];

    if ((campagn as any).group) {
      const group = await this.groupRepo.findOne({
        where: { id: (campagn as any).group.id },
        relations: ['groupContactEntities', 'groupContactEntities.contact'],
      });
      if (!group) throw new NotFoundException('Groupe introuvable');
      contacts = (group.groupContactEntities || []).map((gc: any) => gc.contact).filter(Boolean);
    } else {
      contacts = await this.contactRepo.find({ where: { user: { id: userId } } });
    }

    if (contacts.length === 0) {
      throw new BadRequestException('Aucun contact disponible pour cette campagne');
    }

    const messages = contacts.map((contact) =>
      this.messageRepo.create({
        content: campagn.message || campagn.template.content,
        phone: contact.phone,
        status: 'pending',
        contact,
        campagn,
      }),
    );

    await this.messageRepo.save(messages);
    await this.campagnRepo.update(campagnId, { status: 'sent' });

    return { sent: messages.length, campagnId, targetGroup: (campagn as any).group?.name || null };
  }
}