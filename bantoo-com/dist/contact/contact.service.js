"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const contact_entity_1 = require("./entities/contact.entity");
const typeorm_2 = require("typeorm");
const audit_service_1 = require("../audit/audit.service");
let ContactService = class ContactService {
    constructor(contactRepository, audiService) {
        this.contactRepository = contactRepository;
        this.audiService = audiService;
    }
    normalizePhone(phone) {
        const cleaned = phone.replace(/[\s\-\.\(\)]/g, '');
        if (cleaned.startsWith('+'))
            return cleaned;
        if (cleaned.startsWith('00'))
            return '+' + cleaned.slice(2);
        if (cleaned.startsWith('223'))
            return '+' + cleaned;
        if (cleaned.length === 8)
            return '+223' + cleaned;
        return '+' + cleaned;
    }
    safeDate(val) {
        if (!val)
            return null;
        const d = new Date(val);
        return isNaN(d.getTime()) ? null : d;
    }
    async create(userId, data) {
        const phone = this.normalizePhone(data.phone);
        const existing = await this.contactRepository.findOne({ where: { phone, userId } });
        if (existing)
            throw new common_1.BadRequestException(`Conatct avec le numéro ${phone} existe déjà`);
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
            customFields: data.customFields
        });
        return this.contactRepository.save(contact);
    }
    async findAll(userId, filters) {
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
    async findOne(userId, id) {
        const c = await this.contactRepository.findOne({ where: { id, userId } });
        if (!c)
            throw new common_1.NotFoundException('Contact introuvable');
        return c;
    }
    async update(userId, id, data) {
        const contact = await this.findOne(userId, id);
        if (data.phone)
            data.phone = this.normalizePhone(data.phone);
        if (data.hasConsent === true && !contact.consentDate) {
            data.consentDate = new Date();
        }
        if (data.hasConsent === false) {
            data.consentDate = null;
        }
        if (data.consentDate !== undefined && data.consentDate !== null) {
            data.consentDate = this.safeDate(data.consentDate);
        }
        Object.assign(contact, data);
        const saved = await this.contactRepository.save(contact);
        await this.audiService.log(userId, 'contact.update', { contactId: id });
        return saved;
    }
    async remove(userId, id) {
        const contact = await this.findOne(userId, id);
        await this.audiService.log(userId, 'contact.delete', { contactId: id, phone: contact.phone });
        return this.contactRepository.remove(contact);
    }
    async optOut(userId, id, reason) {
        const contact = await this.findOne(userId, id);
        contact.optedOut = true;
        contact.optedOutAt = new Date();
        contact.optedOutReason = reason || null;
        contact.hasConsent = false;
        contact.consentDate = null;
        await this.contactRepository.save(contact);
        await this.audiService.log(userId, 'contact.optedOut', { contactId: id });
        return { message: 'Contact désabonné' };
    }
    async createBulk(userId, contacts) {
        let created = 0;
        let skipped = 0;
        const errors = [];
        for (const raw of contacts) {
            if (!raw.phone) {
                skipped++;
                continue;
            }
            try {
                const phone = this.normalizePhone(raw.phone);
                const exists = await this.contactRepository.findOne({ where: { phone, userId } });
                if (exists) {
                    skipped++;
                    continue;
                }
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
            }
            catch (e) {
                skipped++;
                errors.push(`${raw.phone}: ${e.message}`);
            }
        }
        await this.audiService.log(userId, 'contact.bulk_import', { created, skipped });
        return { created, skipped, total: contacts.length, errors: errors.slice(0, 10) };
    }
    async findReachable(userId) {
        return this.contactRepository.find({
            where: { userId, hasConsent: true, optedOut: false },
        });
    }
    async consentStats(userId) {
        const total = await this.contactRepository.count({ where: { userId } });
        const consented = await this.contactRepository.count({ where: { userId, hasConsent: true, optedOut: false } });
        const optedOut = await this.contactRepository.count({ where: { userId, optedOut: true } });
        const noConsent = total - consented - optedOut;
        return { total, consented, optedOut, noConsent, reachable: consented };
    }
};
exports.ContactService = ContactService;
exports.ContactService = ContactService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(contact_entity_1.Contact)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        audit_service_1.AuditService])
], ContactService);
function 𝚒𝚏(arg0) {
    throw new Error('Function not implemented.');
}
//# sourceMappingURL=contact.service.js.map