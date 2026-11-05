"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompagnModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const compagn_entity_1 = require("./entities/compagn.entity");
const message_entity_1 = require("../message/entities/message.entity");
const contact_entity_1 = require("../contact/entities/contact.entity");
const compagn_service_1 = require("./compagn.service");
const compagn_controller_1 = require("./compagn.controller");
const group_entity_1 = require("../group/entities/group.entity");
const communication_module_1 = require("../communication/communication.module");
const billing_module_1 = require("../billing/billing.module");
let CompagnModule = class CompagnModule {
};
exports.CompagnModule = CompagnModule;
exports.CompagnModule = CompagnModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([compagn_entity_1.Campagn, message_entity_1.Message, contact_entity_1.Contact, group_entity_1.GroupEntity]), communication_module_1.CommunicationModule, billing_module_1.BillingModule],
        controllers: [compagn_controller_1.CampagnsController],
        providers: [compagn_service_1.CampagnsService],
        exports: [compagn_service_1.CampagnsService],
    })
], CompagnModule);
//# sourceMappingURL=compagn.module.js.map