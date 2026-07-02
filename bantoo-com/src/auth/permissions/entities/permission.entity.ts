import { RolePermission } from "../../role-permission/entities/role-permission.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Role } from "../../roles/entities/role.entity";


@Entity()
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  key!: string; 

  @Column({ nullable: true })
  description!: string;

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.permission, { onDelete: 'CASCADE' })
  rolePermissions!: RolePermission[];

}