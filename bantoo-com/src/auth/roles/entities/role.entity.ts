import { User } from "../../user/entities/user.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { RolePermission } from "../../role-permission/entities/role-permission.entity";
import { Permission } from "../../permissions/entities/permission.entity";

@Entity()
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  name!: string; 

  @Column({ nullable: true })
  description!: string;

  @OneToMany(() => User, (user) => user.roles, { onDelete: 'CASCADE' })
  users: User[];

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role, { onDelete: 'CASCADE' })
  rolePermissions!: RolePermission[];


}