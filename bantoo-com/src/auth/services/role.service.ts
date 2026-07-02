import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../roles/entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { RolePermission } from '../role-permission/entities/role-permission.entity';
import { PermissionService } from './permission.service';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepo: Repository<Role>,
    @InjectRepository(RolePermission)
    private rolePermRepo: Repository<RolePermission>,

    private readonly permissionService: PermissionService,
  ) {}

  async create(data: Partial<Role>) {
    const role = this.roleRepo.create(data);
    return this.roleRepo.save(role);
  }

  async findAll() {
    return this.roleRepo.find({relations:['rolePermissions','rolePermissions.permission']});
  }

  async findOne(id: string) {
      const role = await this.roleRepo.findOne({
        where: { id },
        relations:['rolePermissions','rolePermissions.permission']
      });

      if(!role){
        throw new NotFoundException('Role introuvable');
      }
      return role;  
    }

  async assignPermissions(roleId: string, permissionKeys: string[]) {
    const role = await this.roleRepo.findOne({ where: { id: roleId } });

    if(!role) throw new NotFoundException('Role introuvable');

    const perms = await this.permissionService.findByKeys(permissionKeys);

    const existing = await this.rolePermRepo.find({
      where: { role: { id: roleId } },
      relations: ['permission'],
    });
    const existingKeys = existing.map((r) => r.permission.key);

    const newPermissions = perms.filter((p) => !existingKeys.includes(p.key));
    const relations = newPermissions.map((p) =>
      this.rolePermRepo.create({
        role: role,
        permission: p,

      }),
    );

    return this.rolePermRepo.save(relations);
  }

  async getPermissions(roleId: string) {
    const relations = await this.rolePermRepo.find({
      where: { role: { id: roleId } }, 
      relations: ['permission'],
    });

    return relations.map((r) => r.permission.key); 
  }

  async removePermission(roleId: string, permissionKey: string) {
    const relation = await this.rolePermRepo.findOne({
      where: { 
        role: { id: roleId },
        permission: { key: permissionKey },
      },
      relations: ['permission', 'role'],
    });

    if (!relation) {
      throw new NotFoundException('Permission non trouvée pour ce rôle');
    }

    return this.rolePermRepo.remove(relation);
  }
  
  async deleteRole(id: string) {
    const role = await this.roleRepo.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException('Role introuvable');
    }
    return this.roleRepo.remove(role);
  }

  async update(id: string, data: Partial<Role>) {
    const role = await this.findOne(id);  
    Object.assign(role, data);
    return this.roleRepo.save(role);
  }

  async seedRoles() {
    const defaultRoles = [
      { name: 'admin', description: 'Administrateur' },
      { name: 'agent', description: 'Agent de terrain' },
      { name: 'client', description: 'Client final' },
    ];

    for (const roleData of defaultRoles) {
      const existingRole = await this.roleRepo.findOne({
        where: { name: roleData.name },
      });

      if (!existingRole) {
        await this.create(roleData);
      }
    }
  }

}  