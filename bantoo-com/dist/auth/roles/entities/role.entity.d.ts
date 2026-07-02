import { User } from "../../user/entities/user.entity";
import { RolePermission } from "../../role-permission/entities/role-permission.entity";
export declare class Role {
    id: string;
    name: string;
    description: string;
    users: User[];
    rolePermissions: RolePermission[];
}
