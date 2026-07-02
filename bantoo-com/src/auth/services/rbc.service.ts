import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePermission } from '../role-permission/entities/role-permission.entity';

@Injectable()
export class RBCService {
  constructor(
    @InjectRepository(RolePermission)
    private rolePermissionRepo: Repository<RolePermission>,
  ) {}

  async getPermissionsByRole(roleId: string) {
    const rolePermissions = await this.rolePermissionRepo.find({
      where: { role: { id: roleId } },
      relations: ['permission'],
    });

    return rolePermissions.map((rp) => rp.permission.key);
  }
}
