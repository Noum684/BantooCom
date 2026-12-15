"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommunicationModule = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const communication_controller_1 = require("./communication.controller");
const communication_service_1 = require("./communication.service");
const orange_auth_service_1 = require("./orange/orange-auth.service");
const orange_sms_service_1 = require("./orange/orange-sms.service");
const orange_admin_controller_1 = require("./orange/orange-admin.controller");
const billing_module_1 = require("../billing/billing.module");
let CommunicationModule = class CommunicationModule {
};
exports.CommunicationModule = CommunicationModule;
exports.CommunicationModule = CommunicationModule = __decorate([
    (0, common_1.Module)({
        imports: [axios_1.HttpModule, billing_module_1.BillingModule],
        controllers: [communication_controller_1.CommunicationController, orange_admin_controller_1.OrangeAdminController],
        providers: [communication_service_1.CommunicationService, orange_auth_service_1.OrangeAuthService, orange_sms_service_1.OrangeSmsService],
        exports: [communication_service_1.CommunicationService, orange_auth_service_1.OrangeAuthService, orange_sms_service_1.OrangeSmsService],
    })
], CommunicationModule);
//# sourceMappingURL=communication.module.js.map