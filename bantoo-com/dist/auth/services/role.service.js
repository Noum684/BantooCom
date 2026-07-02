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
exports.RoleService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const role_entity_1 = require("../roles/entities/role.entity");
const role_permission_entity_1 = require("../role-permission/entities/role-permission.entity");
const permission_service_1 = require("./permission.service");
let RoleService = class RoleService {
    constructor(roleRepo, rolePermRepo, permissionService) {
        this.roleRepo = roleRepo;
        this.rolePermRepo = rolePermRepo;
        this.permissionService = permissionService;
    }
    async create(data) {
        const role = this.roleRepo.create(data);
        return this.roleRepo.save(role);
    }
    async findAll() {
        return this.roleRepo.find({ relations: ['rolePermissions', 'rolePermissions.permission'] });
    }
    async findOne(id) {
        const role = await this.roleRepo.findOne({
            where: { id },
            relations: ['rolePermissions', 'rolePermissions.permission']
        });
        if (!role) {
            throw new common_1.NotFoundException('Role introuvable');
        }
        return role;
    }
    async assignPermissions(roleId, permissionKeys) {
        const role = await this.roleRepo.findOne({ where: { id: roleId } });
        if (!role)
            throw new common_1.NotFoundException('Role introuvable');
        const perms = await this.permissionService.findByKeys(permissionKeys);
        const existing = await this.rolePermRepo.find({
            where: { role: { id: roleId } },
            relations: ['permission'],
        });
        const existingKeys = existing.map((r) => r.permission.key);
        const newPermissions = perms.filter((p) => !existingKeys.includes(p.key));
        const relations = newPermissions.map((p) => this.rolePermRepo.create({
            role: role,
            permission: p,
        }));
        return this.rolePermRepo.save(relations);
    }
    async getPermissions(roleId) {
        const relations = await this.rolePermRepo.find({
            where: { role: { id: roleId } },
            relations: ['permission'],
        });
        return relations.map((r) => r.permission.key);
    }
    async removePermission(roleId, permissionKey) {
        const relation = await this.rolePermRepo.findOne({
            where: {
                role: { id: roleId },
                permission: { key: permissionKey },
            },
            relations: ['permission', 'role'],
        });
        if (!relation) {
            throw new common_1.NotFoundException('Permission non trouvée pour ce rôle');
        }
        return this.rolePermRepo.remove(relation);
    }
    async deleteRole(id) {
        const role = await this.roleRepo.findOne({ where: { id } });
        if (!role) {
            throw new common_1.NotFoundException('Role introuvable');
        }
        return this.roleRepo.remove(role);
    }
    async update(id, data) {
        const role = await this.findOne(id);
        Object.assign(role, data);
        return this.roleRepo.save(role);
    }
    async seedRoles() {
        const defaultRoles = [
            { name: 'admin', description: 'Administrateur' },
            { name: 'agent', description: 'Agent de terrain' },
            { name: 'client', description: 'Client final' },
        ];
        for (const roleData of defaultRoles) {
            const existingRole = await this.roleRepo.findOne({
                where: { name: roleData.name },
            });
            if (!existingRole) {
                await this.create(roleData);
            }
        }
    }
};
exports.RoleService = RoleService;
exports.RoleService = RoleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __param(1, (0, typeorm_1.InjectRepository)(role_permission_entity_1.RolePermission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        permission_service_1.PermissionService])
], RoleService);
//# sourceMappingURL=role.service.js.map