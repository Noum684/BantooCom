import { RolePermission } from "../../role-permission/entities/role-permission.entity";
export declare class Permission {
    id: string;
    key: string;
    description: string;
    rolePermissions: RolePermission[];
}
