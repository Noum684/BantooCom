
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/roles.entity';

export const ALL_PERMISSIONS = [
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

@Injectable()
export class RolesService {
    constructor(
        @InjectRepository(Role)
        private roleRepo: Repository<Role>,
    ) { }

    findAll() { 
        return this.roleRepo.find({ order: { createdAt: 'ASC' } }); 
    }

    findOne(id: string) { 
        return this.roleRepo.findOne({ where: { id } }); 
    }

    getPermissions() { 
        return ALL_PERMISSIONS; 
    }

    create(data: { name: string; description?: string; permissions?: string[] }) {
        const role = this.roleRepo.create(data);
        return this.roleRepo.save(role);
    }

    async update(id: string, data: Partial<Role>) {
        const role = await this.roleRepo.findOne({ where: { id } });
        if (!role) throw new NotFoundException('Rôle introuvable');
        Object.assign(role, data);
        return this.roleRepo.save(role);
    }

    async remove(id: string) {
        const role = await this.roleRepo.findOne({ where: { id } });
        if (!role) throw new NotFoundException('Rôle introuvable');
        if (role.isSystem) throw new BadRequestException('Les rôles système ne peuvent pas être supprimés');
        return this.roleRepo.remove(role);
    }

    async seed() {
        const existing = await this.roleRepo.count();
        if (existing > 0) return { message: 'Rôles déjà initialisés' };

        await this.roleRepo.save([
            { name: 'Admin', description: 'Accès complet', permissions: ALL_PERMISSIONS, isSystem: true },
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
}
