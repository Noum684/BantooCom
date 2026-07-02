import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import { Permission } from '../permissions/entities/permission.entity';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permission)
    private readonly permRepo: Repository<Permission>,
  ) {}

  async create(data: Partial<Permission>) {
    const permission = this.permRepo.create(data);
    return this.permRepo.save(permission);
  }

  async findAll() {
    return this.permRepo.find({
      order: { key: 'ASC' },
    });
  }

  async findOne(id: string) {
    const permission = await this.permRepo.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException('Permission introuvable');
    }

    return permission;
  }

  async findByKeys(keys: string[]) {
    return this.permRepo.find({
      where: {
        key: In(keys),
      },
    });
  }

  async update(id: string, data: Partial<Permission>) {
    const permission = await this.findOne(id);

    Object.assign(permission, data);
    return this.permRepo.save(permission);
  }

  async remove(id: string) {
    const permission = await this.findOne(id);
    return this.permRepo.remove(permission);
  }

  async seedPermissions() {
    const defaultPermissions = [
      'sms.send',
      'sms.view',
      'whatsapp.send',
      'whatsapp.view',
      'contacts.manage',
      'campaigns.send',
      'campaigns.view',
      'users.manage',
      'roles.manage',
    ];

    const existing = await this.permRepo.find();
    const existingKeys = existing.map((p) => p.key);

    const toCreate = defaultPermissions
      .filter((key) => !existingKeys.includes(key))
      .map((key) =>
        this.permRepo.create({
          key,
          description: key,
        }),
      );

    if (toCreate.length > 0) {
      await this.permRepo.save(toCreate);
    }

    return {
      created: toCreate.length,
      total: existing.length + toCreate.length,
    };
  }
}