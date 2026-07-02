import { Repository } from 'typeorm';
import { Role } from '../roles/entities/role.entity';
import { RolePermission } from '../role-permission/entities/role-permission.entity';
import { PermissionService } from './permission.service';
export declare class RoleService {
    private roleRepo;
    private rolePermRepo;
    private readonly permissionService;
    constructor(roleRepo: Repository<Role>, rolePermRepo: Repository<RolePermission>, permissionService: PermissionService);
    create(data: Partial<Role>): Promise<Role>;
    findAll(): Promise<Role[]>;
    findOne(id: string): Promise<Role>;
    assignPermissions(roleId: string, permissionKeys: string[]): Promise<RolePermission[]>;
    getPermissions(roleId: string): Promise<string[]>;
    removePermission(roleId: string, permissionKey: string): Promise<RolePermission>;
    deleteRole(id: string): Promise<Role>;
    update(id: string, data: Partial<Role>): Promise<Role>;
    seedRoles(): Promise<void>;
}
