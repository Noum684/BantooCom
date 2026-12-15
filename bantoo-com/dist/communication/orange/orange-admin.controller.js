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
exports.OrangeAdminController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
const platform_admin_guard_1 = require("../../auth/guards/platform-admin.guard");
const orange_auth_service_1 = require("./orange-auth.service");
const orange_sms_service_1 = require("./orange-sms.service");
let OrangeAdminController = class OrangeAdminController {
    constructor(auth, sms) {
        this.auth = auth;
        this.sms = sms;
    }
    async status() {
        const status = await this.auth.status();
        return { ...status, contracts: status.ok ? await this.sms.contracts() : null };
    }
    refresh() {
        return this.auth.status(true);
    }
};
exports.OrangeAdminController = OrangeAdminController;
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OrangeAdminController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('refresh'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrangeAdminController.prototype, "refresh", null);
exports.OrangeAdminController = OrangeAdminController = __decorate([
    (0, common_1.Controller)('admin/orange'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, platform_admin_guard_1.PlatformAdminGuard),
    __metadata("design:paramtypes", [orange_auth_service_1.OrangeAuthService, orange_sms_service_1.OrangeSmsService])
], OrangeAdminController);
//# sourceMappingURL=orange-admin.controller.js.map