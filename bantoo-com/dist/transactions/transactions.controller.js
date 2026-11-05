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
exports.TransactionsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const transactions_service_1 = require("./transactions.service");
const online_sales_service_1 = require("./online-sales.service");
const transactions_dto_1 = require("./dto/transactions.dto");
const num = (v) => (v !== undefined && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);
const uuid = (v) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : undefined);
let TransactionsController = class TransactionsController {
    constructor(service, online) {
        this.service = service;
        this.online = online;
    }
    listMerchants(req) {
        return this.service.listMerchants(req.user.userId);
    }
    createMerchant(req, dto) {
        return this.service.createMerchant(req.user.userId, dto);
    }
    getMerchant(req, id) {
        return this.service.getMerchant(req.user.userId, id);
    }
    updateMerchant(req, id, dto) {
        return this.service.updateMerchant(req.user.userId, id, dto);
    }
    removeMerchant(req, id) {
        return this.service.removeMerchant(req.user.userId, id);
    }
    sell(req, dto) {
        return this.service.sell(req.user.userId, dto);
    }
    listPayments(req, status, method, merchantId, eventId, q, page, limit) {
        return this.service.listPayments(req.user.userId, {
            status, method, merchantId: uuid(merchantId), eventId: uuid(eventId),
            q: q?.trim() || undefined, page: num(page), limit: num(limit),
        });
    }
    async exportPayments(req, res, status, method, merchantId, eventId, q) {
        const csv = await this.service.exportPaymentsCsv(req.user.userId, {
            status, method, merchantId: uuid(merchantId), eventId: uuid(eventId), q: q?.trim() || undefined,
        });
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="paiements-${new Date().toISOString().slice(0, 10)}.csv"`);
        res.send(csv);
    }
    getPayment(req, id) {
        return this.service.getPayment(req.user.userId, id);
    }
    verify(req, id) {
        return this.online.verifyPayment(req.user.userId, id);
    }
    refund(req, id, dto) {
        return this.service.refund(req.user.userId, id, dto);
    }
    listCommissions(req, status, merchantId) {
        return this.service.listCommissions(req.user.userId, { status, merchantId: uuid(merchantId) });
    }
    payCommission(req, id) {
        return this.service.payCommission(req.user.userId, id);
    }
    payMerchant(req, merchantId) {
        return this.service.payMerchant(req.user.userId, merchantId);
    }
    listRefunds(req) {
        return this.service.listRefunds(req.user.userId);
    }
    stats(req) {
        return this.service.stats(req.user.userId);
    }
};
exports.TransactionsController = TransactionsController;
__decorate([
    (0, common_1.Get)('merchants'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "listMerchants", null);
__decorate([
    (0, common_1.Post)('merchants'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, transactions_dto_1.CreateMerchantDto]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "createMerchant", null);
__decorate([
    (0, common_1.Get)('merchants/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "getMerchant", null);
__decorate([
    (0, common_1.Patch)('merchants/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, transactions_dto_1.UpdateMerchantDto]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "updateMerchant", null);
__decorate([
    (0, common_1.Delete)('merchants/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "removeMerchant", null);
__decorate([
    (0, common_1.Post)('sales'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, transactions_dto_1.SaleDto]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "sell", null);
__decorate([
    (0, common_1.Get)('payments'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('method')),
    __param(3, (0, common_1.Query)('merchantId')),
    __param(4, (0, common_1.Query)('eventId')),
    __param(5, (0, common_1.Query)('q')),
    __param(6, (0, common_1.Query)('page')),
    __param(7, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "listPayments", null);
__decorate([
    (0, common_1.Get)('payments/export'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('method')),
    __param(4, (0, common_1.Query)('merchantId')),
    __param(5, (0, common_1.Query)('eventId')),
    __param(6, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "exportPayments", null);
__decorate([
    (0, common_1.Get)('payments/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "getPayment", null);
__decorate([
    (0, common_1.Post)('payments/:id/verify'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "verify", null);
__decorate([
    (0, common_1.Post)('payments/:id/refund'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, transactions_dto_1.RefundDto]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "refund", null);
__decorate([
    (0, common_1.Get)('commissions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('merchantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "listCommissions", null);
__decorate([
    (0, common_1.Patch)('commissions/:id/pay'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "payCommission", null);
__decorate([
    (0, common_1.Post)('commissions/pay-merchant/:merchantId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('merchantId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "payMerchant", null);
__decorate([
    (0, common_1.Get)('refunds'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "listRefunds", null);
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TransactionsController.prototype, "stats", null);
exports.TransactionsController = TransactionsController = __decorate([
    (0, common_1.Controller)('transactions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [transactions_service_1.TransactionsService,
        online_sales_service_1.OnlineSalesService])
], TransactionsController);
//# sourceMappingURL=transactions.controller.js.map