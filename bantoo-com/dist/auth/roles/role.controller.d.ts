import { RoleService } from '../services/role.service';
export declare class RoleController {
    private service;
    constructor(service: RoleService);
    create(dto: {
        name: string;
        permissions: string[];
    }): Promise<import("./entities/role.entity").Role>;
    findAll(): Promise<import("./entities/role.entity").Role[]>;
    assignPermissions(id: string, permissions: string[]): Promise<import("../role-permission/entities/role-permission.entity").RolePermission[]>;
}
