import { Repository } from 'typeorm';
import { Permission } from '../permissions/entities/permission.entity';
export declare class PermissionService {
    private readonly permRepo;
    constructor(permRepo: Repository<Permission>);
    create(data: Partial<Permission>): Promise<Permission>;
    findAll(): Promise<Permission[]>;
    findOne(id: string): Promise<Permission>;
    findByKeys(keys: string[]): Promise<Permission[]>;
    update(id: string, data: Partial<Permission>): Promise<Permission>;
    remove(id: string): Promise<Permission>;
    seedPermissions(): Promise<{
        created: number;
        total: number;
    }>;
}
