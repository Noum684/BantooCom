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
exports.CompanyMember = exports.CompanyRole = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../auth/user/entities/user.entity");
const company_entity_1 = require("./company.entity");
const roles_entity_1 = require("../../roles/entities/roles.entity");
var CompanyRole;
(function (CompanyRole) {
    CompanyRole["ADMIN"] = "ADMIN";
    CompanyRole["MEMBER"] = "MEMBER";
})(CompanyRole || (exports.CompanyRole = CompanyRole = {}));
let CompanyMember = class CompanyMember {
};
exports.CompanyMember = CompanyMember;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], CompanyMember.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], CompanyMember.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], CompanyMember.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: CompanyRole,
        default: CompanyRole.MEMBER,
    }),
    __metadata("design:type", String)
], CompanyMember.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], CompanyMember.prototype, "roleId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => roles_entity_1.Role, { onDelete: 'SET NULL', nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'roleId' }),
    __metadata("design:type", Object)
], CompanyMember.prototype, "customRole", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, (company) => company.members, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'companyId' }),
    __metadata("design:type", company_entity_1.Company)
], CompanyMember.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], CompanyMember.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], CompanyMember.prototype, "createdAt", void 0);
exports.CompanyMember = CompanyMember = __decorate([
    (0, typeorm_1.Entity)('company_members'),
    (0, typeorm_1.Unique)(['companyId', 'userId']),
    (0, typeorm_1.Unique)(['userId'])
], CompanyMember);
//# sourceMappingURL=company-member.entity.js.map