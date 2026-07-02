import { Permission } from "../../permissions/entities/permission.entity";
import { Role } from "../../roles/entities/role.entity";
export declare class RolePermission {
    id: string;
    role: Role;
    permission: Permission;
}
