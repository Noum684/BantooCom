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
exports.CampagnsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const compagn_entity_1 = require("./entities/compagn.entity");
const message_entity_1 = require("../message/entities/message.entity");
const contact_entity_1 = require("../contact/entities/contact.entity");
const group_entity_1 = require("../group/entities/group.entity");
const communication_service_1 = require("../communication/communication.service");
const billing_service_1 = require("../billing/billing.service");
const audit_service_1 = require("../audit/audit.service");
let CampagnsService = class CampagnsService {
    constructor(campagnRepo, messageRepo, contactRepo, groupRepo, billingService, communicationService, auditService) {
        this.campagnRepo = campagnRepo;
        this.messageRepo = messageRepo;
        this.contactRepo = contactRepo;
        this.groupRepo = groupRepo;
        this.billingService = billingService;
        this.communicationService = communicationService;
        this.auditService = auditService;
    }
    async create(userId, dto) {
        const campagn = this.campagnRepo.create({
            user: { id: userId },
            name: dto.name,
            type: dto.type,
            message: dto.message,
            template: dto.templateId ? { id: dto.templateId } : undefined,
            group: dto.groupId ? { id: dto.groupId } : undefined,
            status: 'draft',
        });
        const saved = this.campagnRepo.save(campagn);
        await this.auditService.log(userId, 'campaign.create', {
            campaignId: (await saved).id
        });
        return saved;
    }
    findAllByUser(userId) {
        return this.campagnRepo.find({
            where: { user: { id: userId } },
            relations: ['template', 'messages', 'group'],
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(userId, id) {
        const campagn = await this.campagnRepo.findOne({
            where: { id },
            relations: ['user', 'template', 'messages', 'messages.contact', 'group'],
        });
        if (!campagn)
            throw new common_1.NotFoundException('Campagne introuvable');
        if (campagn.user.id !== userId)
            throw new common_1.ForbiddenException('Accès refusé');
        return campagn;
    }
    async update(userId, id, dto) {
        const campagn = await this.findOne(userId, id);
        if (dto.groupId !== undefined) {
            campagn.group = dto.groupId ? { id: dto.groupId } : null;
        }
        Object.assign(campagn, { ...dto, groupId: undefined });
        return this.campagnRepo.save(campagn);
    }
    async remove(userId, id) {
        const campagn = await this.findOne(userId, id);
        await this.auditService.log(userId, 'campaign.delete', { campaignId: id });
        return this.campagnRepo.remove(campagn);
    }
    async sendCampagn(userId, campagnId) {
        const campagn = await this.findOne(userId, campagnId);
        if (!campagn.template)
            throw new common_1.BadRequestException('Aucun template associé');
        let contacts;
        if (campagn.group) {
            const group = await this.groupRepo.findOne({
                where: { id: campagn.group.id },
                relations: ['groupContactEntities', 'groupContactEntities.contact'],
            });
            if (!group)
                throw new common_1.NotFoundException('Groupe introuvable');
            contacts = (group.groupContactEntities || []).map((gc) => gc.contact).filter(Boolean);
        }
        else {
            contacts = await this.contactRepo.find({ where: { user: { id: userId } } });
        }
        if (!contacts.length)
            throw new common_1.BadRequestException('Aucun contact disponible');
        const reachable = contacts.filter(c => c.hasConsent && !c.optedOut);
        const blocked = contacts.length - reachable.length;
        if (!reachable.length) {
            throw new common_1.BadRequestException(`
        Aucun contact joignable. ${blocked} contact(s) sans consentement ou désabonné (s) ` +
                `Mettez à jour les consentements avant d'envoyer`);
        }
        const channel = campagn.type;
        const hasCredits = await this.billingService.checkAndDeductCredits(userId, channel);
        if (!hasCredits) {
            throw new common_1.BadRequestException(`Crédits ${channel === 'sms' ? 'SMS' : 'WhatsApp'} insuffisants. Recharger sur /billing.`);
        }
        const content = campagn.message || campagn.template.content;
        const results = [];
        const batchSize = 10;
        for (let i = 0; i < contacts.length; i += batchSize) {
            const batch = contacts.slice(i, i + batchSize);
            const batchResults = await Promise.all(batch.map(contact => this.communicationService.sendCampaignMessage(channel, contact.phone, content)));
            results.push(...batchResults);
            if (i + batchSize < contacts.length) {
                await new Promise(r => setTimeout(r, 500));
            }
        }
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
        if (sentCount > 0) {
            await this.billingService.deductCredits(userId, channel, sentCount);
        }
        const failedCount = messages.filter(m => m.status === 'failed').length;
        await this.campagnRepo.update(campagnId, { status: 'sent' });
        await this.auditService.log(userId, 'campaign.sent', {
            campaignId: campagnId, sent: sentCount, failed: failedCount, blocked
        });
        return {
            sent: sentCount,
            failed: failedCount,
            blocked,
            total: contacts.length,
            reachable: reachable.length,
            campagnId,
        };
    }
};
exports.CampagnsService = CampagnsService;
exports.CampagnsService = CampagnsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(compagn_entity_1.Campagn)),
    __param(1, (0, typeorm_1.InjectRepository)(message_entity_1.Message)),
    __param(2, (0, typeorm_1.InjectRepository)(contact_entity_1.Contact)),
    __param(3, (0, typeorm_1.InjectRepository)(group_entity_1.GroupEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        billing_service_1.BillingService,
        communication_service_1.CommunicationService,
        audit_service_1.AuditService])
], CampagnsService);
//# sourceMappingURL=compagn.service.js.map