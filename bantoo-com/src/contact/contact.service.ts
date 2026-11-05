import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConsentOrigin, Contact } from './entities/contact.entity';
import { Repository } from 'typeorm';
import { CreateContactDto } from './dto/create-conact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { BulkContactItemDto } from './dto/bulk-import-contacts.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(Contact)
    private contactRepository: Repository<Contact>,
    private audiService: AuditService,
  ) { }

  private normalizePhone(phone: string): string {
    const cleaned = phone.replace(/[\s\-\.\(\)]/g, '');
    if (cleaned.startsWith('+')) return cleaned;
    if (cleaned.startsWith('00')) return '+' + cleaned.slice(2);
    if (cleaned.startsWith('223')) return '+' + cleaned;
    if (cleaned.length === 8) return '+223' + cleaned;
    return '+' + cleaned;
  }
  private safeDate(val:any):Date | null{
    if(!val) return null;
    const d = new Date(val);
    return isNaN(d.getTime())? null : d;
  }
   
  async create(userId: string, data: {
    name: string;
    phone: string;
    email?: string;
    hasConsent?: boolean;
    consentOrigin?: string;
    consentNote?: string;
    // consentDate?: Date
    tags?: string[];
    customFields?: Record<string, any>;
  }) {
    const phone = this.normalizePhone(data.phone);
    // 𝚅é𝚛𝚒𝚏𝚒𝚎𝚛 𝚍𝚘𝚞𝚋𝚕𝚘𝚗
    const existing = await this.contactRepository.findOne({ where: { phone, userId } });
    if (existing) throw new BadRequestException(`Conatct avec le numéro ${phone} existe déjà`);
    const contact = this.contactRepository.create({
      name: data.name,
      phone,
      email: data.email,
      userId,
      hasConsent: data.hasConsent || false,
      consentOrigin: data.consentOrigin || 'manual',
      consentDate: data.hasConsent ? new Date() : null,
      consentNote: data.consentNote,
      tags: data.tags,
      customFields:data.customFields
    });
    return this.contactRepository.save(contact)
  }

  async findAll(userId: string, filters?: {
    search?: string;
    hasConsent?: boolean;
    optedOut?: boolean;
    tags?: string[];
  }) {
    const qb = this.contactRepository.createQueryBuilder('c')
      .where('c.userId = :userId', { userId });
    if (filters?.search) {
      qb.andWhere('(c.name ILIKE :q OR c.phone ILIKE :q OR c.email ILIKE :q)', {
        q: `%${filters.search}%`,
      });
    }
    if (filters?.hasConsent !== undefined) {
      qb.andWhere('c.hasConsent = :hasConsent', { hasConsent: filters.hasConsent });
    }
    if (filters?.optedOut !== undefined) {
      qb.andWhere('c.optedOut = :optedOut', { optedOut: filters?.optedOut });
    }
    return qb.orderBy('c.createdAt', 'DESC').getMany();
  }

  async findOne(userId: string, id: string) {
    const c = await this.contactRepository.findOne({ where: { id, userId } });
    if (!c) throw new NotFoundException('Contact introuvable');
    return c;
  }


  async update(userId: string, id: string, data: Partial<Contact>) {
    const contact = await this.findOne(userId, id);
    if (data.phone) data.phone = this.normalizePhone(data.phone);
    if (data.hasConsent === true && !contact.consentDate) {
      (data as any).consentDate = new Date()
    }
    if (data.hasConsent === false) {
      (data as any).consentDate = null;
    }
    if(data.consentDate !== undefined && data.consentDate !== null){
      data.consentDate = this.safeDate(data.consentDate);
    }
    Object.assign(contact, data);
    const saved = await this.contactRepository.save(contact);
    await this.audiService.log(userId, 'contact.update', { contactId: id });
    return saved;
  }


  async remove(userId: string, id: string) {
    const contact = await this.findOne(userId, id);
    await this.audiService.log(userId, 'contact.delete', { contactId: id, phone: contact.phone });
    return this.contactRepository.remove(contact);
  }


  /** Désinscription (opt-out) d'un contact */
  async optOut(userId: string, id: string, reason?: string) {
    const contact = await this.findOne(userId, id);
    contact.optedOut = true;
    contact.optedOutAt = new Date();
    contact.optedOutReason = reason || null
    contact.hasConsent = false;
    contact.consentDate = null;
    await this.contactRepository.save(contact);
    await this.audiService.log(userId, 'contact.optedOut', { contactId: id });
    return { message: 'Contact désabonné' };
  }


  /** Import bulk avec normalisation + gestion consentement */
  async createBulk(userId: string, contacts: Array<{
    name?: string;
    phone: string;
    email?: string;
    hasConsent?: boolean;
    consentOrigin?: ConsentOrigin;
  }>) {
    let created = 0;
    let skipped = 0;
    const errors: string[] = [];
    for (const raw of contacts) {
      if (!raw.phone) { skipped++; continue; }
      try {
        const phone = this.normalizePhone(raw.phone);
        const exists = await this.contactRepository.findOne({ where: { phone, userId } });
        if (exists) { skipped++; continue; }
        await this.contactRepository.save(this.contactRepository.create({
          name: raw.name || phone,
          phone,
          email: raw.email,
          userId,
          hasConsent: raw.hasConsent || false,
          consentOrigin: raw.consentOrigin || 'import',
          consentDate: raw.hasConsent ? new Date() : undefined,
        }));
        created++;
      } catch (e: any) {
        skipped++;
        errors.push(`${raw.phone}: ${e.message}`);
      }
    }
    await this.audiService.log(userId, 'contact.bulk_import', { created, skipped });
    return { created, skipped, total: contacts.length, errors: errors.slice(0, 10) };
  }


  /** Contacts joignables (consentement OK + non désinscrits) */
  async findReachable(userId: string): Promise<Contact[]> {
    return this.contactRepository.find({
      where: { userId, hasConsent: true, optedOut: false },
    });
  }

  
  /** Stats consentement */
  async consentStats(userId: string) {
    const total = await this.contactRepository.count({ where: { userId } });
    const consented = await this.contactRepository.count({ where: { userId, hasConsent: true, optedOut: false } });
    const optedOut = await this.contactRepository.count({ where: { userId, optedOut: true } });
    const noConsent = total - consented - optedOut;
    return { total, consented, optedOut, noConsent, reachable: consented };
  }
}

function 𝚒𝚏(arg0: boolean) {
  throw new Error('Function not implemented.');
}
