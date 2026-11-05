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
exports.CompanyScope = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const company_member_entity_1 = require("../company/entities/company-member.entity");
let CompanyScope = class CompanyScope {
    constructor(members) {
        this.members = members;
    }
    async membership(userId) {
        const m = await this.members.findOne({ where: { userId } });
        if (!m) {
            throw new common_1.ForbiddenException({
                statusCode: 403,
                code: 'NO_COMPANY',
                message: "Renseignez d'abord votre entreprise (Paramètres → Entreprise).",
            });
        }
        return m;
    }
    async companyId(userId) {
        return (await this.membership(userId)).companyId;
    }
    async requireAdmin(userId) {
        const m = await this.membership(userId);
        if (m.role !== company_member_entity_1.CompanyRole.ADMIN) {
            throw new common_1.ForbiddenException("Action réservée aux administrateurs de l'entreprise");
        }
        return m;
    }
};
exports.CompanyScope = CompanyScope;
exports.CompanyScope = CompanyScope = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(company_member_entity_1.CompanyMember)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CompanyScope);
//# sourceMappingURL=company-scope.service.js.map