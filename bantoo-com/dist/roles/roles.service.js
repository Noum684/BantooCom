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
exports.RolesService = exports.ALL_PERMISSIONS = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_entity_1 = require("./entities/roles.entity");
exports.ALL_PERMISSIONS = [
    'contacts:read', 'contacts:write', 'contacts:delete',
    'groups:read', 'groups:write', 'groups:delete',
    'campaigns:read', 'campaigns:write', 'campaigns:delete', 'campaigns:send',
    'templates:read', 'templates:write', 'templates:delete',
    'messages:read', 'messages:delete',
    'providers:read', 'providers:write',
    'analytics:read',
    'settings:read', 'settings:write',
    'users:read', 'users:write',
    'roles:read', 'roles:write',
];
let RolesService = class RolesService {
    constructor(roleRepo) {
        this.roleRepo = roleRepo;
    }
    findAll() {
        return this.roleRepo.find({ order: { createdAt: 'ASC' } });
    }
    findOne(id) {
        return this.roleRepo.findOne({ where: { id } });
    }
    getPermissions() {
        return exports.ALL_PERMISSIONS;
    }
    create(data) {
        const role = this.roleRepo.create(data);
        return this.roleRepo.save(role);
    }
    async update(id, data) {
        const role = await this.roleRepo.findOne({ where: { id } });
        if (!role)
            throw new common_1.NotFoundException('Rôle introuvable');
        Object.assign(role, data);
        return this.roleRepo.save(role);
    }
    async remove(id) {
        const role = await this.roleRepo.findOne({ where: { id } });
        if (!role)
            throw new common_1.NotFoundException('Rôle introuvable');
        if (role.isSystem)
            throw new common_1.BadRequestException('Les rôles système ne peuvent pas être supprimés');
        return this.roleRepo.remove(role);
    }
    async seed() {
        const existing = await this.roleRepo.count();
        if (existing > 0)
            return { message: 'Rôles déjà initialisés' };
        await this.roleRepo.save([
            { name: 'Admin', description: 'Accès complet', permissions: exports.ALL_PERMISSIONS, isSystem: true },
            {
                name: 'Manager', description: 'Gestion des campagnes et contacts', permissions: [
                    'contacts:read', 'contacts:write', 'groups:read', 'groups:write',
                    'campaigns:read', 'campaigns:write', 'campaigns:send',
                    'templates:read', 'templates:write', 'messages:read', 'analytics:read',
                ], isSystem: true
            },
            {
                name: 'Viewer', description: 'Lecture seule', permissions: [
                    'contacts:read', 'groups:read', 'campaigns:read', 'templates:read', 'messages:read', 'analytics:read',
                ], isSystem: true
            },
        ]);
        return { message: '3 rôles créés (Admin, Manager, Viewer)' };
    }
};
exports.RolesService = RolesService;
exports.RolesService = RolesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(roles_entity_1.Role)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RolesService);
//# sourceMappingURL=roles.service.js.map