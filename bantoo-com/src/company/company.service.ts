import {
    Injectable,
    BadRequestException,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { Company } from './entities/company.entity';
import {
    CompanyMember,
    CompanyRole,
} from './entities/company-member.entity';

@Injectable()
export class CompanyService {
    constructor(
        private readonly dataSource: DataSource,

        @InjectRepository(Company)
        private readonly companyRepo: Repository<Company>,

        @InjectRepository(CompanyMember)
        private readonly memberRepo: Repository<CompanyMember>,
    ) { }

    /**
     * Crée une entreprise et attribue le rôle ADMIN
     * à l'utilisateur qui la crée.
     */
    async createCompany(
        userId: string,
        data: {
            name: string;
            phone?: string;
            email?: string;
            address?: string;
            website?: string;
            logoUrl?: string;
        },
        manager?: EntityManager,
    ) {
        if (!data?.name?.trim()) {
            throw new BadRequestException(
                'Le nom de l’entreprise est obligatoire.',
            );
        }

        const existingMembership = await (manager ?? this.dataSource.manager)
            .getRepository(CompanyMember)
            .findOne({ where: { userId } });

        if (existingMembership) {
            throw new BadRequestException(
                'Vous appartenez déjà à une entreprise.',
            );
        }
        // Si un manager est fourni (ex. inscription), on rejoint sa transaction.
        const run = async (m: EntityManager) => {
            const companyRepo = m.getRepository(Company);
            const memberRepo = m.getRepository(CompanyMember);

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
                role: CompanyRole.ADMIN,
            });

            await memberRepo.save(membership);

            return savedCompany;
        };

        return manager ? run(manager) : this.dataSource.transaction(run);
    }

    /**
     * Vérifie que l'utilisateur est administrateur
     * de l'entreprise concernée.
     */
    async requireAdmin(companyId: string, userId: string) {
        const membership = await this.memberRepo.findOne({
            where: { companyId, userId },
        });

        if (!membership || membership.role !== CompanyRole.ADMIN) {
            throw new ForbiddenException(
                'Action réservée à l’administrateur de cette entreprise.',
            );
        }

        return membership;
    }

    /**
     * Récupère l'entreprise associée à l'utilisateur connecté.
     */
    async getMyCompany(userId: string) {
        const membership = await this.memberRepo.findOne({
            where: { userId },
            relations: { company: true },
        });

        if (!membership) {
            throw new NotFoundException(
                'Aucune entreprise associée à cet utilisateur.',
            );
        }

        const company = membership.company;

        // On conserve les noms attendus par ton ancien SettingsService.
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

    /**
     * Modifie les coordonnées de l'entreprise.
     * Seul un ADMIN peut effectuer cette opération.
     */
    async updateMyCompany(
        userId: string,
        data: {
            name?: string;
            companyName?: string;
            companyPhone?: string;
            companyEmail?: string;
            companyAddress?: string;
            companyWebsite?: string;
            companyLogo?: string;
        },
    ) {
        const membership = await this.memberRepo.findOne({
            where: { userId },
            relations: { company: true },
        });

        if (!membership) {
            throw new NotFoundException(
                'Aucune entreprise associée à cet utilisateur.',
            );
        }

        await this.requireAdmin(membership.companyId, userId);

        const company = membership.company;

        // Les noms publics sont convertis vers les propriétés de Company.
        if (data.name !== undefined || data.companyName !== undefined) {
            const name = data.companyName ?? data.name;

            if (!name?.trim()) {
                throw new BadRequestException(
                    'Le nom de l’entreprise ne peut pas être vide.',
                );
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
}