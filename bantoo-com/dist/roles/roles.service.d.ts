import { Repository } from 'typeorm';
import { Role } from './entities/roles.entity';
export declare const ALL_PERMISSIONS: string[];
export declare class RolesService {
    private roleRepo;
    constructor(roleRepo: Repository<Role>);
    findAll(): Promise<Role[]>;
    findOne(id: string): Promise<Role | null>;
    getPermissions(): string[];
    create(data: {
        name: string;
        description?: string;
        permissions?: string[];
    }): Promise<Role>;
    update(id: string, data: Partial<Role>): Promise<Role>;
    remove(id: string): Promise<Role>;
    seed(): Promise<{
        message: string;
    }>;
}
