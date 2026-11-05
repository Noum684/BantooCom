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
exports.CreditsGuard = exports.CREDITS_KEY = void 0;
exports.RequireCredits = RequireCredits;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const billing_service_1 = require("../billing.service");
exports.CREDITS_KEY = 'credits_channel';
function RequireCredits(channel) {
    return (target, key, descriptor) => {
        Reflect.defineMetadata(exports.CREDITS_KEY, channel, descriptor.value);
        return descriptor;
    };
}
let CreditsGuard = class CreditsGuard {
    constructor(reflector, billingService) {
        this.reflector = reflector;
        this.billingService = billingService;
    }
    async canActivate(context) {
        const channel = Reflect.getMetadata(exports.CREDITS_KEY, context.getHandler());
        if (!channel)
            return true;
        const request = context.switchToHttp().getRequest();
        const userId = request.user?.userId;
        if (!userId)
            return false;
        const hasCredits = await this.billingService.checkCreditsOnly(userId, channel);
        if (!hasCredits) {
            throw new common_1.ForbiddenException(`Crédits ${channel === 'sms' ? 'SMS' : 'WhatsApp'} insuffisants. Rechargez votre compte sur /billing.`);
        }
        return true;
    }
};
exports.CreditsGuard = CreditsGuard;
exports.CreditsGuard = CreditsGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        billing_service_1.BillingService])
], CreditsGuard);
//# sourceMappingURL=credits.guard.js.map