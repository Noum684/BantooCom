import { Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Permission } from "../../permissions/entities/permission.entity";
import { Role } from "../../roles/entities/role.entity";

@Entity()
export class RolePermission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Role, (role) => role.rolePermissions,{ onDelete: 'CASCADE' })
  role!: Role;

  @ManyToOne(() => Permission, (permission) => permission.rolePermissions,{ onDelete: 'CASCADE' })
  permission!: Permission;
}