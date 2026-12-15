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
exports.CommunicationController = exports.SendMessageDto = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const communication_service_1 = require("./communication.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const billing_service_1 = require("../billing/billing.service");
class SendMessageDto {
}
exports.SendMessageDto = SendMessageDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(6, 20),
    __metadata("design:type", String)
], SendMessageDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 1000),
    __metadata("design:type", String)
], SendMessageDto.prototype, "message", void 0);
let CommunicationController = class CommunicationController {
    constructor(service, billingService) {
        this.service = service;
        this.billingService = billingService;
    }
    async sendSms(body, req) {
        const userId = req.user.userId;
        if (!(await this.billingService.checkAndDeductCredits(userId, 'sms', 1))) {
            throw new common_1.ForbiddenException('Crédits SMS insuffisants. Rechargez sur /billing.');
        }
        try {
            return await this.service.sendSms(body.phone, body.message);
        }
        catch (e) {
            await this.billingService.deductCredits(userId, 'sms', 1);
            throw e;
        }
    }
    async sendWhatsApp(body, req) {
        const userId = req.user.userId;
        if (!(await this.billingService.checkAndDeductCredits(userId, 'whatsapp', 1))) {
            throw new common_1.ForbiddenException('Crédits WhatsApp insuffisants. Rechargez sur /billing.');
        }
        try {
            return await this.service.sendWhatsApp(body.phone, body.message);
        }
        catch (e) {
            await this.billingService.deductCredits(userId, 'whatsapp', 1);
            throw e;
        }
    }
};
exports.CommunicationController = CommunicationController;
__decorate([
    (0, common_1.Post)('sms'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [SendMessageDto, Object]),
    __metadata("design:returntype", Promise)
], CommunicationController.prototype, "sendSms", null);
__decorate([
    (0, common_1.Post)('whatsapp'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [SendMessageDto, Object]),
    __metadata("design:returntype", Promise)
], CommunicationController.prototype, "sendWhatsApp", null);
exports.CommunicationController = CommunicationController = __decorate([
    (0, common_1.Controller)('communication'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [communication_service_1.CommunicationService,
        billing_service_1.BillingService])
], CommunicationController);
//# sourceMappingURL=communication.controller.js.map