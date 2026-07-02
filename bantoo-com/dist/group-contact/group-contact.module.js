"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupContactModule = void 0;
const common_1 = require("@nestjs/common");
const group_contact_service_1 = require("./group-contact.service");
const group_contact_controller_1 = require("./group-contact.controller");
const contact_entity_1 = require("../contact/entities/contact.entity");
const group_entity_1 = require("../group/entities/group.entity");
const group_contact_entity_1 = require("./entities/group-contact.entity");
const typeorm_1 = require("@nestjs/typeorm");
let GroupContactModule = class GroupContactModule {
};
exports.GroupContactModule = GroupContactModule;
exports.GroupContactModule = GroupContactModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([group_contact_entity_1.GroupContactEntity, group_entity_1.GroupEntity, contact_entity_1.Contact])],
        providers: [group_contact_service_1.GroupContactService],
        controllers: [group_contact_controller_1.GroupContactController]
    })
], GroupContactModule);
//# sourceMappingURL=group-contact.module.js.map