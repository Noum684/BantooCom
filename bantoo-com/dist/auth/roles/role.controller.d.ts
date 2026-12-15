import { RoleService } from '../services/role.service';
export declare class RoleController {
    private service;
    constructor(service: RoleService);
    assignPermissions(id: string, permissions: string[]): Promise<import("../role-permission/entities/role-permission.entity").RolePermission[]>;
}
