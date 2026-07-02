import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolePermission } from '../../role-permission/entities/role-permission.entity';
import { Permission } from '../entities/permission.entity';
import { PermissionService } from '../../services/permission.service';
import { PermissionController } from '../permission.controller';
import { Role } from '../../roles/entities/role.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Permission, Role, RolePermission]),
  ],
  exports:[PermissionService],
  providers: [PermissionService],
  controllers: [PermissionController],
})
export class PermissionModule {}