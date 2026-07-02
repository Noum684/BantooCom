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
exports.GroupContactService = void 0;
const common_1 = require("@nestjs/common");
const group_contact_entity_1 = require("./entities/group-contact.entity");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const contact_entity_1 = require("../contact/entities/contact.entity");
const group_entity_1 = require("../group/entities/group.entity");
let GroupContactService = class GroupContactService {
    constructor(groupContactRepository, groupRepository, contactRepository) {
        this.groupContactRepository = groupContactRepository;
        this.groupRepository = groupRepository;
        this.contactRepository = contactRepository;
    }
    async addContactToGroup(groupId, contactId) {
        const group = await this.groupRepository.findOne({ where: { id: groupId } });
        const contact = await this.contactRepository.findOne({ where: { id: contactId } });
        if (!group || !contact)
            throw new Error('Group or Contact not found');
        const groupContact = this.groupContactRepository.create({ group, contact });
        return this.groupContactRepository.save(groupContact);
    }
    findAll() {
        return this.groupContactRepository.find({ relations: ['group', 'contact'] });
    }
};
exports.GroupContactService = GroupContactService;
exports.GroupContactService = GroupContactService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(group_contact_entity_1.GroupContactEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(group_entity_1.GroupEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(contact_entity_1.Contact)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], GroupContactService);
//# sourceMappingURL=group-contact.service.js.map