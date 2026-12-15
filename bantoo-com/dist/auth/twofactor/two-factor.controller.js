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
exports.TwoFactorController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
const two_factor_service_1 = require("./two-factor.service");
const two_factor_dto_1 = require("./dto/two-factor.dto");
let TwoFactorController = class TwoFactorController {
    constructor(service) {
        this.service = service;
    }
    status(req) {
        return this.service.status(req.user.userId);
    }
    setup(req) {
        return this.service.setup(req.user.userId);
    }
    enable(req, dto) {
        return this.service.enable(req.user.userId, dto.code);
    }
    disable(req, dto) {
        return this.service.disable(req.user.userId, dto.password, dto.code);
    }
    backupCodes(req, dto) {
        return this.service.regenerateBackupCodes(req.user.userId, dto.code);
    }
};
exports.TwoFactorController = TwoFactorController;
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TwoFactorController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('setup'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TwoFactorController.prototype, "setup", null);
__decorate([
    (0, throttler_1.Throttle)({ default: { limit: 10, ttl: 60_000 } }),
    (0, common_1.Post)('enable'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, two_factor_dto_1.CodeDto]),
    __metadata("design:returntype", void 0)
], TwoFactorController.prototype, "enable", null);
__decorate([
    (0, throttler_1.Throttle)({ default: { limit: 10, ttl: 60_000 } }),
    (0, common_1.Post)('disable'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, two_factor_dto_1.DisableTwoFactorDto]),
    __metadata("design:returntype", void 0)
], TwoFactorController.prototype, "disable", null);
__decorate([
    (0, throttler_1.Throttle)({ default: { limit: 10, ttl: 60_000 } }),
    (0, common_1.Post)('backup-codes'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, two_factor_dto_1.CodeDto]),
    __metadata("design:returntype", void 0)
], TwoFactorController.prototype, "backupCodes", null);
exports.TwoFactorController = TwoFactorController = __decorate([
    (0, common_1.Controller)('auth/2fa'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [two_factor_service_1.TwoFactorService])
], TwoFactorController);
//# sourceMappingURL=two-factor.controller.js.map