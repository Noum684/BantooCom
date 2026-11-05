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
exports.PublicController = void 0;
const common_1 = require("@nestjs/common");
const online_sales_service_1 = require("./online-sales.service");
const transactions_dto_1 = require("./dto/transactions.dto");
const rate_limit_guard_1 = require("./rate-limit.guard");
let PublicController = class PublicController {
    constructor(online) {
        this.online = online;
    }
    event(id) {
        return this.online.publicEvent(id);
    }
    checkout(id, dto) {
        return this.online.checkout(id, dto);
    }
    order(id) {
        return this.online.order(id);
    }
    webhook(body) {
        return this.online.handleWebhook(body);
    }
    ping() {
        return { status: 'ok' };
    }
};
exports.PublicController = PublicController;
__decorate([
    (0, common_1.Get)('events/:id'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "event", null);
__decorate([
    (0, common_1.Post)('events/:id/checkout'),
    (0, common_1.UseGuards)(rate_limit_guard_1.RateLimitGuard),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, transactions_dto_1.CheckoutDto]),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "checkout", null);
__decorate([
    (0, common_1.Get)('orders/:id'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "order", null);
__decorate([
    (0, common_1.Post)('webhook/cinetpay'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "webhook", null);
__decorate([
    (0, common_1.Get)('webhook/cinetpay'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "ping", null);
exports.PublicController = PublicController = __decorate([
    (0, common_1.Controller)('public'),
    __metadata("design:paramtypes", [online_sales_service_1.OnlineSalesService])
], PublicController);
//# sourceMappingURL=public.controller.js.map