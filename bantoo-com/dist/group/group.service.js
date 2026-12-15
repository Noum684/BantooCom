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
    constructor(groupRepository, groupContactRepository, contactRepository, dataSource) {
        this.groupRepository = groupRepository;
        this.groupContactRepository = groupContactRepository;
        this.contactRepository = contactRepository;
        this.dataSource = dataSource;
    }
    create(userId, dto) {
        return this.dataSource.transaction(async (m) => {
            const repo = m.getRepository(group_entity_1.GroupEntity);
            const group = await repo.save(repo.create({ name: dto.name, description: dto.description ?? null, user: { id: userId } }));
            const r = dto.contactIds?.length
                ? await this.attach(m, group.id, userId, dto.contactIds)
                : { added: 0, skipped: 0 };
            return { ...group, contactsAdded: r.added, contactsSkipped: r.skipped };
        });
    }
    findAllByUser(userId) {
        return this.groupRepository.find({
            where: { user: { id: userId } },
            relations: ['groupContactEntities', 'groupContactEntities.contact'],
            order: { createdAt: 'DESC' },
        });
    }
    async owned(userId, id) {
        const group = await this.groupRepository.findOne({ where: { id, user: { id: userId } } });
        if (!group)
            throw new common_1.NotFoundException('Groupe introuvable');
        return group;
    }
    async findOne(userId, id) {
        const group = await this.groupRepository.findOne({
            where: { id, user: { id: userId } },
            relations: ['groupContactEntities', 'groupContactEntities.contact'],
        });
        if (!group)
            throw new common_1.NotFoundException('Groupe introuvable');
        return group;
    }
    async update(userId, id, data) {
        const group = await this.owned(userId, id);
        if (data.name !== undefined)
            group.name = data.name;
        if (data.description !== undefined)
            group.description = data.description || null;
        return this.groupRepository.save(group);
    }
    async remove(userId, id) {
        const group = await this.owned(userId, id);
        await this.groupContactRepository.delete({ group: { id } });
        return this.groupRepository.remove(group);
    }
    async attach(m, groupId, userId, contactIds) {
        const unique = [...new Set(contactIds)];
        const mine = await m.getRepository(contact_entity_1.Contact).find({ where: { id: (0, typeorm_2.In)(unique), userId }, select: { id: true } });
        const mineIds = mine.map((c) => c.id);
        const present = mineIds.length
            ? await m.getRepository(group_contact_entity_1.GroupContactEntity).find({
                where: { group: { id: groupId }, contact: { id: (0, typeorm_2.In)(mineIds) } },
                relations: ['contact'],
            })
            : [];
        const have = new Set(present.map((gc) => gc.contact.id));
        const toAdd = mineIds.filter((id) => !have.has(id));
        for (let i = 0; i < toAdd.length; i += 1000) {
            await m.getRepository(group_contact_entity_1.GroupContactEntity).insert(toAdd.slice(i, i + 1000).map((id) => ({ group: { id: groupId }, contact: { id } })));
        }
        return { added: toAdd.length, skipped: unique.length - toAdd.length };
    }
    async addContacts(userId, groupId, contactIds) {
        await this.owned(userId, groupId);
        const r = await this.dataSource.transaction((m) => this.attach(m, groupId, userId, contactIds));
        return { added: r.added, skipped: r.skipped, total: contactIds.length };
    }
    async addContact(userId, groupId, contactId) {
        const group = await this.owned(userId, groupId);
        const contact = await this.contactRepository.findOne({ where: { id: contactId, userId } });
        if (!contact)
            throw new common_1.NotFoundException('Contact introuvable');
        const exists = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (exists)
            return exists;
        return this.groupContactRepository.save(this.groupContactRepository.create({ group, contact }));
    }
    async removeContact(userId, groupId, contactId) {
        await this.owned(userId, groupId);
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
        typeorm_2.Repository,
        typeorm_2.DataSource])
], GroupService);
//# sourceMappingURL=group.service.js.map