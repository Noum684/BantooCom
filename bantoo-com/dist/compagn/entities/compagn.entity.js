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
exports.Campagn = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../auth/user/entities/user.entity");
const templates_entity_1 = require("../../templates/entities/templates.entity");
const message_entity_1 = require("../../message/entities/message.entity");
const group_entity_1 = require("../../group/entities/group.entity");
let Campagn = class Campagn {
};
exports.Campagn = Campagn;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Campagn.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Campagn.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Campagn.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Campagn.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'draft' }),
    __metadata("design:type", String)
], Campagn.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Campagn.prototype, "scheduledAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.campagns, { onDelete: 'CASCADE' }),
    __metadata("design:type", user_entity_1.User)
], Campagn.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => templates_entity_1.Template, (template) => template.campagns, { nullable: true, onDelete: 'SET NULL' }),
    __metadata("design:type", templates_entity_1.Template)
], Campagn.prototype, "template", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => group_entity_1.GroupEntity, { nullable: true, onDelete: 'SET NULL' }),
    __metadata("design:type", group_entity_1.GroupEntity)
], Campagn.prototype, "group", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => message_entity_1.Message, (message) => message.campagn),
    __metadata("design:type", Array)
], Campagn.prototype, "messages", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Campagn.prototype, "createdAt", void 0);
exports.Campagn = Campagn = __decorate([
    (0, typeorm_1.Entity)()
], Campagn);
//# sourceMappingURL=compagn.entity.js.map