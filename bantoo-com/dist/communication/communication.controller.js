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
exports.CommunicationController = void 0;
const common_1 = require("@nestjs/common");
const communication_service_1 = require("./communication.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const billing_service_1 = require("../billing/billing.service");
let CommunicationController = class CommunicationController {
    constructor(service, billingService) {
        this.service = service;
        this.billingService = billingService;
    }
    async sendSms(body, req) {
        const hasCredits = await this.billingService.checkCreditsOnly(req.user.userId, 'sms');
        if (!hasCredits)
            throw new common_1.ForbiddenException('Crédits SMS insuffisants. Rechargez sur /billing.');
        const result = await this.service.sendSms(body.phone, body.message);
        if (result.success)
            await this.billingService.deductCredits(req.user.userId, 'sms', 1);
        return result;
    }
    async sendWhatsApp(body, req) {
        const hasCredits = await this.billingService.checkCreditsOnly(req.user.userId, 'whatsapp');
        if (!hasCredits)
            throw new common_1.ForbiddenException('Crédits WhatsApp insuffisants. Rechargez sur /billing.');
        const result = await this.service.sendWhatsApp(body.phone, body.message);
        if (result.success)
            await this.billingService.deductCredits(req.user.userId, 'whatsapp', 1);
        return result;
    }
};
exports.CommunicationController = CommunicationController;
__decorate([
    (0, common_1.Post)('sms'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CommunicationController.prototype, "sendSms", null);
__decorate([
    (0, common_1.Post)('whatsapp'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CommunicationController.prototype, "sendWhatsApp", null);
exports.CommunicationController = CommunicationController = __decorate([
    (0, common_1.Controller)('communication'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [communication_service_1.CommunicationService,
        billing_service_1.BillingService])
], CommunicationController);
//# sourceMappingURL=communication.controller.js.map