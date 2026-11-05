import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campagn } from './entities/compagn.entity';
import { Message } from '../message/entities/message.entity';
import { Contact } from '../contact/entities/contact.entity';
import { GroupEntity } from '../group/entities/group.entity';
import { CreateCampagnDto } from './dto/create-campagn.dto';
import { UpdateCampagnDto } from './dto/update-campagn.dto';
import { CommunicationService } from '../communication/communication.service';
import { BillingService } from '../billing/billing.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class CampagnsService {
  constructor(
    @InjectRepository(Campagn) private campagnRepo: Repository<Campagn>,
    @InjectRepository(Message) private messageRepo: Repository<Message>,
    @InjectRepository(Contact) private contactRepo: Repository<Contact>,
    @InjectRepository(GroupEntity) private groupRepo: Repository<GroupEntity>,
    private readonly billingService: BillingService,
    private communicationService: CommunicationService,
    private auditService: AuditService,
  ) { }

  async create(userId: string, dto: any) {
    const campagn = this.campagnRepo.create({
      user: { id: userId } as any,
      name: dto.name,
      type: dto.type,
      message: dto.message,
      template: dto.templateId ? ({ id: dto.templateId } as any) : undefined,
      group: dto.groupId ? ({ id: dto.groupId } as any) : undefined,
      status: 'draft',
    });
    const saved = this.campagnRepo.save(campagn);
    await this.auditService.log(userId, 'campaign.create',{
      campaignId:(await saved).id
    });
    return saved
  }

  findAllByUser(userId: string) {
    return this.campagnRepo.find({
      where: { user: { id: userId } },
      relations: ['template', 'messages', 'group'],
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
    await this.auditService.log(userId,'campaign.delete', {campaignId:id});
    return this.campagnRepo.remove(campagn);
  }

  async sendCampagn(userId: string, campagnId: string) {
    const campagn = await this.findOne(userId, campagnId);
    if (!campagn.template) throw new BadRequestException('Aucun template associé');

    // Récupérer les contacts selon le groupe ou tous les contacts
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

    if (!contacts.length) throw new BadRequestException('Aucun contact disponible');

    const reachable = contacts.filter(c =>c.hasConsent && !c.optedOut);
    const blocked = contacts.length - reachable.length;
    if(!reachable.length){
      throw new BadRequestException(`
        Aucun contact joignable. ${blocked} contact(s) sans consentement ou désabonné (s) ` +
      `Mettez à jour les consentements avant d'envoyer`);
    }

    const channel = campagn.type as 'sms' | 'whatsapp';
    const hasCredits = await this.billingService.checkAndDeductCredits(userId, channel);
    if(!hasCredits){
      throw new BadRequestException(`Crédits ${channel === 'sms' ? 'SMS' : 'WhatsApp'} insuffisants. Recharger sur /billing.`)
    }

    const content = campagn.message || campagn.template.content;
    // Envoyer les messages en parallèle (par batch de 10 pour éviter le rate limiting)
    const results: any[] = [];

    const batchSize = 10;

    for (let i = 0; i < contacts.length; i += batchSize) {
      const batch = contacts.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(contact =>
          this.communicationService.sendCampaignMessage(channel, contact.phone, content)
        )
      );
      results.push(...batchResults);
      // Petite pause entre les batches pour respecter les rate limits
      if (i + batchSize < contacts.length) {
        await new Promise(r => setTimeout(r, 500));
      }
    }

    // Sauvegarder les messages en base
    const messages = contacts.map((contact, idx) => {
      const result = results[idx];
      return this.messageRepo.create({
        content,
        phone: contact.phone,
        status: result?.success ? 'sent' : 'failed',
        contact,
        campagn,
      });
    });

    await this.messageRepo.save(messages);

    const sentCount = messages.filter(m => m.status === 'sent').length;

    // Déduire des crédit
    if (sentCount > 0) {
      await this.billingService.deductCredits(userId, channel, sentCount);
    }
    const failedCount = messages.filter(m => m.status === 'failed').length;

    await this.campagnRepo.update(campagnId, { status: 'sent' });
    await this.auditService.log(userId, 'campaign.sent',{
      campaignId:campagnId, sent: sentCount, failed: failedCount, blocked
    });

    return {
      sent: sentCount,
      failed: failedCount,
      blocked,
      total: contacts.length,
      reachable:reachable.length,
      campagnId,
    };
  }
}