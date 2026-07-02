import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolePermission } from '../role-permission/entities/role-permission.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { Role } from './entities/role.entity';
import { RoleService } from '../services/role.service';
import { RoleController } from './role.controller';
import { PermissionModule } from '../permissions/permission.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permission, RolePermission]),
    PermissionModule,
  ],
  providers: [RoleService],
  controllers: [RoleController],
})
export class RoleModule {}