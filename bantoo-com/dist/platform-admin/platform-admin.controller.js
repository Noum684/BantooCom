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
exports.PlatformAdminController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const platform_admin_guard_1 = require("../auth/guards/platform-admin.guard");
const platform_admin_service_1 = require("./platform-admin.service");
class StatusDto {
}
__decorate([
    (0, class_validator_1.IsIn)(['active', 'inactive']),
    __metadata("design:type", String)
], StatusDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300),
    __metadata("design:type", String)
], StatusDto.prototype, "reason", void 0);
class CreditsDto {
}
__decorate([
    (0, class_validator_1.IsIn)(['sms', 'whatsapp']),
    __metadata("design:type", String)
], CreditsDto.prototype, "channel", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(-1_000_000),
    (0, class_validator_1.Max)(1_000_000),
    __metadata("design:type", Number)
], CreditsDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(3),
    (0, class_validator_1.MaxLength)(300),
    __metadata("design:type", String)
], CreditsDto.prototype, "reason", void 0);
class PlanDto {
}
__decorate([
    (0, class_validator_1.IsIn)(['free', 'starter', 'business', 'enterprise']),
    __metadata("design:type", String)
], PlanDto.prototype, "plan", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], PlanDto.prototype, "expiresAt", void 0);
class AdminFlagDto {
}
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], AdminFlagDto.prototype, "isPlatformAdmin", void 0);
let PlatformAdminController = class PlatformAdminController {
    constructor(s) {
        this.s = s;
    }
    overview(days) { return this.s.overview(days); }
    users(q) { return this.s.users(q); }
    user(id) { return this.s.userDetail(id); }
    status(r, id, b) { return this.s.setStatus(r.user.userId, id, b.status, b.reason); }
    credits(r, id, b) {
        if (!b.amount)
            return { error: 'Montant nul' };
        return this.s.adjustCredits(r.user.userId, id, b.channel, b.amount, b.reason);
    }
    plan(r, id, b) { return this.s.setPlan(r.user.userId, id, b.plan, b.expiresAt); }
    admin(r, id, b) { return this.s.setAdmin(r.user.userId, id, b.isPlatformAdmin); }
    purchases(q) { return this.s.purchasesQuery(q); }
    async export(q, res) {
        const csv = await this.s.purchasesCsv(q);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="achats-${new Date().toISOString().slice(0, 10)}.csv"`);
        res.send(csv);
    }
    recheck(r, id) { return this.s.recheckPurchase(r.user.userId, id); }
    activity(q) { return this.s.activity(q); }
    actions() { return this.s.activityActions(); }
};
exports.PlatformAdminController = PlatformAdminController;
__decorate([
    (0, common_1.Get)('overview'),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "overview", null);
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "users", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "user", null);
__decorate([
    (0, common_1.Patch)('users/:id/status'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, StatusDto]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('users/:id/credits'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, CreditsDto]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "credits", null);
__decorate([
    (0, common_1.Patch)('users/:id/plan'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, PlanDto]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "plan", null);
__decorate([
    (0, common_1.Patch)('users/:id/admin'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, AdminFlagDto]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "admin", null);
__decorate([
    (0, common_1.Get)('purchases'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "purchases", null);
__decorate([
    (0, common_1.Get)('purchases/export'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PlatformAdminController.prototype, "export", null);
__decorate([
    (0, common_1.Post)('purchases/:id/recheck'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "recheck", null);
__decorate([
    (0, common_1.Get)('activity'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "activity", null);
__decorate([
    (0, common_1.Get)('activity/actions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PlatformAdminController.prototype, "actions", null);
exports.PlatformAdminController = PlatformAdminController = __decorate([
    (0, common_1.Controller)('admin/platform'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, platform_admin_guard_1.PlatformAdminGuard),
    __metadata("design:paramtypes", [platform_admin_service_1.PlatformAdminService])
], PlatformAdminController);
//# sourceMappingURL=platform-admin.controller.js.map