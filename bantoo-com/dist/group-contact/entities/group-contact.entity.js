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
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupContactEntity = void 0;
const contact_entity_1 = require("../../contact/entities/contact.entity");
const group_entity_1 = require("../../group/entities/group.entity");
const typeorm_1 = require("typeorm");
let GroupContactEntity = class GroupContactEntity {
};
exports.GroupContactEntity = GroupContactEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], GroupContactEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => group_entity_1.GroupEntity, (group) => group.groupContactEntities, { onDelete: 'CASCADE' }),
    __metadata("design:type", group_entity_1.GroupEntity)
], GroupContactEntity.prototype, "group", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => contact_entity_1.Contact, (contact) => contact.groupContacts, { onDelete: 'CASCADE' }),
    __metadata("design:type", contact_entity_1.Contact)
], GroupContactEntity.prototype, "contact", void 0);
exports.GroupContactEntity = GroupContactEntity = __decorate([
    (0, typeorm_1.Entity)()
], GroupContactEntity);
//# sourceMappingURL=group-contact.entity.js.map