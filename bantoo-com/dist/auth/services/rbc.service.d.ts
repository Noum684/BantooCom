import { Repository } from 'typeorm';
import { RolePermission } from '../role-permission/entities/role-permission.entity';
export declare class RBCService {
    private rolePermissionRepo;
    constructor(rolePermissionRepo: Repository<RolePermission>);
    getPermissionsByRole(roleId: string): Promise<string[]>;
}
