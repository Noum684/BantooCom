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
exports.CompanyService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const company_entity_1 = require("./entities/company.entity");
const company_member_entity_1 = require("./entities/company-member.entity");
let CompanyService = class CompanyService {
    constructor(dataSource, companyRepo, memberRepo) {
        this.dataSource = dataSource;
        this.companyRepo = companyRepo;
        this.memberRepo = memberRepo;
    }
    async createCompany(userId, data, manager) {
        if (!data?.name?.trim()) {
            throw new common_1.BadRequestException('Le nom de l’entreprise est obligatoire.');
        }
        const existingMembership = await (manager ?? this.dataSource.manager)
            .getRepository(company_member_entity_1.CompanyMember)
            .findOne({ where: { userId } });
        if (existingMembership) {
            throw new common_1.BadRequestException('Vous appartenez déjà à une entreprise.');
        }
        const run = async (m) => {
            const companyRepo = m.getRepository(company_entity_1.Company);
            const memberRepo = m.getRepository(company_member_entity_1.CompanyMember);
            const company = companyRepo.create({
                name: data.name.trim(),
                phone: data.phone?.trim() || null,
                email: data.email?.trim() || null,
                address: data.address?.trim() || null,
                website: data.website?.trim() || null,
                logoUrl: data.logoUrl?.trim() || null,
            });
            const savedCompany = await companyRepo.save(company);
            const membership = memberRepo.create({
                companyId: savedCompany.id,
                userId,
                role: company_member_entity_1.CompanyRole.ADMIN,
            });
            await memberRepo.save(membership);
            return savedCompany;
        };
        return manager ? run(manager) : this.dataSource.transaction(run);
    }
    async requireAdmin(companyId, userId) {
        const membership = await this.memberRepo.findOne({
            where: { companyId, userId },
        });
        if (!membership || membership.role !== company_member_entity_1.CompanyRole.ADMIN) {
            throw new common_1.ForbiddenException('Action réservée à l’administrateur de cette entreprise.');
        }
        return membership;
    }
    async getMyCompany(userId) {
        const membership = await this.memberRepo.findOne({
            where: { userId },
            relations: { company: true },
        });
        if (!membership) {
            throw new common_1.NotFoundException('Aucune entreprise associée à cet utilisateur.');
        }
        const company = membership.company;
        return {
            id: company.id,
            companyName: company.name,
            companyPhone: company.phone ?? '',
            companyEmail: company.email ?? '',
            companyAddress: company.address ?? '',
            companyWebsite: company.website ?? '',
            companyLogo: company.logoUrl ?? '',
            role: membership.role,
        };
    }
    async updateMyCompany(userId, data) {
        const membership = await this.memberRepo.findOne({
            where: { userId },
            relations: { company: true },
        });
        if (!membership) {
            throw new common_1.NotFoundException('Aucune entreprise associée à cet utilisateur.');
        }
        await this.requireAdmin(membership.companyId, userId);
        const company = membership.company;
        if (data.name !== undefined || data.companyName !== undefined) {
            const name = data.companyName ?? data.name;
            if (!name?.trim()) {
                throw new common_1.BadRequestException('Le nom de l’entreprise ne peut pas être vide.');
            }
            company.name = name.trim();
        }
        if (data.companyPhone !== undefined) {
            company.phone = data.companyPhone?.trim() || null;
        }
        if (data.companyEmail !== undefined) {
            company.email = data.companyEmail?.trim() || null;
        }
        if (data.companyAddress !== undefined) {
            company.address = data.companyAddress?.trim() || null;
        }
        if (data.companyWebsite !== undefined) {
            company.website = data.companyWebsite?.trim() || null;
        }
        if (data.companyLogo !== undefined) {
            company.logoUrl = data.companyLogo?.trim() || null;
        }
        await this.companyRepo.save(company);
        return {
            message: 'Informations de l’entreprise mises à jour.',
            company: await this.getMyCompany(userId),
        };
    }
};
exports.CompanyService = CompanyService;
exports.CompanyService = CompanyService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(2, (0, typeorm_1.InjectRepository)(company_member_entity_1.CompanyMember)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository])
], CompanyService);
//# sourceMappingURL=company.service.js.map