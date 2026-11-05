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
exports.GroupService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const group_entity_1 = require("./entities/group.entity");
const contact_entity_1 = require("../contact/entities/contact.entity");
const group_contact_entity_1 = require("../group-contact/entities/group-contact.entity");
let GroupService = class GroupService {
    constructor(groupRepository, groupContactRepository, contactRepository) {
        this.groupRepository = groupRepository;
        this.groupContactRepository = groupContactRepository;
        this.contactRepository = contactRepository;
    }
    create(userId, data) {
        const group = this.groupRepository.create({
            ...data,
            user: { id: userId },
        });
        return this.groupRepository.save(group);
    }
    findAllByUser(userId) {
        return this.groupRepository.find({
            where: { user: { id: userId } },
            relations: ['groupContactEntities', 'groupContactEntities.contact'],
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(userId, id) {
        const group = await this.groupRepository.findOne({
            where: { id },
            relations: ['user', 'groupContactEntities', 'groupContactEntities.contact'],
        });
        if (!group)
            throw new common_1.NotFoundException('Groupe introuvable');
        if (group.user.id !== userId)
            throw new common_1.ForbiddenException('Accès refusé');
        return group;
    }
    async update(userId, id, data) {
        const group = await this.findOne(userId, id);
        Object.assign(group, data);
        return this.groupRepository.save(group);
    }
    async remove(userId, id) {
        const group = await this.findOne(userId, id);
        return this.groupRepository.remove(group);
    }
    async addContacts(userId, groupId, contactIds) {
        const results = [];
        for (const contactId of contactIds) {
            try {
                const result = await this.addContact(userId, groupId, contactId);
                results.push(result);
            }
            catch (e) {
            }
        }
        return { added: results.length, total: contactIds.length };
    }
    async addContact(userId, groupId, contactId) {
        const group = await this.findOne(userId, groupId);
        const contact = await this.contactRepository.findOne({ where: { id: contactId } });
        if (!contact)
            throw new common_1.NotFoundException('Contact introuvable');
        const exists = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (exists)
            return exists;
        const gc = this.groupContactRepository.create({ group, contact });
        return this.groupContactRepository.save(gc);
    }
    async removeContact(userId, groupId, contactId) {
        await this.findOne(userId, groupId);
        const gc = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (!gc)
            throw new common_1.NotFoundException('Contact non trouvé dans ce groupe');
        return this.groupContactRepository.remove(gc);
    }
};
exports.GroupService = GroupService;
exports.GroupService = GroupService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(group_entity_1.GroupEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(group_contact_entity_1.GroupContactEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(contact_entity_1.Contact)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], GroupService);
//# sourceMappingURL=group.service.js.map