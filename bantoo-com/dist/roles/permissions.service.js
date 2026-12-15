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
exports.PermissionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const company_member_entity_1 = require("../company/entities/company-member.entity");
const permissions_catalog_1 = require("./permissions.catalog");
let PermissionsService = class PermissionsService {
    constructor(members) {
        this.members = members;
    }
    async resolve(userId) {
        const m = await this.members.findOne({ where: { userId }, relations: ['customRole'] });
        const full = (roleId = null, roleName = null) => ({
            full: true, permissions: [...permissions_catalog_1.ALL_PERMISSIONS], companyId: m?.companyId ?? null,
            companyRole: m?.role ?? null, roleId, roleName,
        });
        if (!m)
            return full();
        if (m.role === company_member_entity_1.CompanyRole.ADMIN)
            return full(m.roleId, m.customRole?.name ?? null);
        if (!m.customRole) {
            return permissions_catalog_1.MEMBER_WITHOUT_ROLE_HAS_FULL_ACCESS
                ? full()
                : { full: false, permissions: [], companyId: m.companyId, companyRole: m.role, roleId: null, roleName: null };
        }
        const perms = (m.customRole.permissions ?? []).filter((p) => permissions_catalog_1.ALL_PERMISSIONS.includes(p));
        return { full: false, permissions: perms, companyId: m.companyId, companyRole: m.role, roleId: m.roleId, roleName: m.customRole.name };
    }
    async can(userId, permission) {
        const a = await this.resolve(userId);
        return a.full || a.permissions.includes(permission);
    }
};
exports.PermissionsService = PermissionsService;
exports.PermissionsService = PermissionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(company_member_entity_1.CompanyMember)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], PermissionsService);
//# sourceMappingURL=permissions.service.js.map