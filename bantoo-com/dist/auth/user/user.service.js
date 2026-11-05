"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const company_member_entity_1 = require("../../company/entities/company-member.entity");
const bcrypt = __importStar(require("bcrypt"));
let UserService = class UserService {
    constructor(userRepo, memberRepo, dataSource) {
        this.userRepo = userRepo;
        this.memberRepo = memberRepo;
        this.dataSource = dataSource;
    }
    view(u, role, meId) {
        return {
            id: u.id,
            name: u.name,
            email: u.email,
            status: u.status,
            createAt: u.createdAt,
            role,
            isMe: u.id === meId
        };
    }
    membership(userId) {
        return this.memberRepo.findOne({ where: { userId } });
    }
    async requireAdmin(meId) {
        const mine = await this.membership(meId);
        if (!mine || mine.role !== company_member_entity_1.CompanyRole.ADMIN) {
            throw new common_1.ForbiddenException("Seul un administrteur de l'entreprise peut faire cette action");
        }
        return mine;
    }
    async loadTarget(meId, targetId) {
        const mine = await this.membership(meId);
        if (targetId === meId) {
            const me = await this.userRepo.findOne({ where: { id: meId } });
            if (!me)
                throw new common_1.NotFoundException('Utilisateur introuvable');
            return { mine, user: me, role: mine?.role ?? null };
        }
        if (!mine)
            throw new common_1.NotFoundException('Utlisateur introuvable');
        const target = await this.memberRepo.findOne({
            where: { companyId: mine.companyId, userId: targetId },
            relations: ['user'],
        });
        if (!target)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        return { mine, user: target.user, role: target.role };
    }
    async findAll(meId) {
        const mine = await this.membership(meId);
        if (!mine) {
            const me = await this.userRepo.findOne({ where: { id: meId } });
            return me ? [this.view(me, null, meId)] : [];
        }
        const members = await this.memberRepo.find({
            where: { companyId: mine.companyId },
            relations: ['user'],
            order: { createdAt: 'ASC' },
        });
        return members.map((m) => this.view(m.user, m.role, meId));
    }
    async findOne(meId, id) {
        const { user, role } = await this.loadTarget(meId, id);
        return this.view(user, role, meId);
    }
    async create(meId, dto) {
        const mine = await this.requireAdmin(meId);
        const exists = await this.userRepo.findOne({
            where: { email: dto.email }
        });
        if (exists)
            throw new common_1.ConflictException('Email déjà utilisé');
        const hashed = await bcrypt.hash(dto.password, 10);
        const role = dto.role === 'ADMIN' ? company_member_entity_1.CompanyRole.ADMIN : company_member_entity_1.CompanyRole.MEMBER;
        const user = await this.dataSource.transaction(async (m) => {
            const users = m.getRepository(user_entity_1.User);
            const saved = await users.save(users.create({ name: dto.name, email: dto.email, password: hashed }));
            const members = m.getRepository(company_member_entity_1.CompanyMember);
            await members.save(members.create({ companyId: mine.companyId, userId: saved.id, role }));
            return saved;
        });
        return this.view(user, role, meId);
    }
    async update(meId, id, dto) {
        const { mine, user, role } = await this.loadTarget(meId, id);
        const isSelf = id === meId;
        const isAdmin = mine?.role === company_member_entity_1.CompanyRole.ADMIN;
        if (!isSelf && isAdmin)
            throw new common_1.ForbiddenException('Action réservée aux administrateurs');
        if (isSelf && (dto.status !== undefined || dto.role !== undefined)) {
            throw new common_1.ForbiddenException('Vous ne pouvez pas modifier votre propre rôle ou status');
        }
        if (dto.name !== undefined)
            user.name = dto.name;
        if (dto.status !== undefined)
            user.status = dto.status;
        await this.userRepo.save(user);
        let newRole = role;
        if (dto.role !== undefined && mine) {
            const target = await this.memberRepo.findOneOrFail({
                where: { companyId: mine.companyId, userId: id },
            });
            if (target.role === company_member_entity_1.CompanyRole.ADMIN && dto.role === 'MEMBER') {
                const admins = await this.memberRepo.count({
                    where: { companyId: mine.companyId, role: company_member_entity_1.CompanyRole.ADMIN },
                });
                if (admins <= 1)
                    throw new common_1.BadRequestException("L'entreprise doit garder au moins un administrateur");
            }
            target.role = dto.role === 'ADMIN' ? company_member_entity_1.CompanyRole.ADMIN : company_member_entity_1.CompanyRole.MEMBER;
            await this.memberRepo.save(target);
            newRole = target.role;
        }
        return this.view(user, newRole, meId);
    }
    async toggleStatus(meId, id) {
        if (id === meId)
            throw new common_1.ForbiddenException('Vous ne pouvez pas désactiver votre propre compte');
        await this.requireAdmin(meId);
        const { user, role } = await this.loadTarget(meId, id);
        user.status = user.status === 'inactive' ? 'active' : 'inactive';
        await this.userRepo.save(user);
        return this.view(user, role, meId);
    }
    async remove(meId, id) {
        if (id === meId)
            throw new common_1.ForbiddenException('Vous ne pouvez pas vous retirer vous-même');
        const mine = await this.requireAdmin(meId);
        const target = await this.memberRepo.findOne({
            where: { companyId: mine.companyId, userId: id }
        });
        if (!target)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        await this.memberRepo.remove(target);
        return { message: "Utilisateur retiré de l'entreprise" };
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(company_member_entity_1.CompanyMember)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], UserService);
;
//# sourceMappingURL=user.service.js.map