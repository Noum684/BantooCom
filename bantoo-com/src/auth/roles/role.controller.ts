import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { RoleService } from '../services/role.service';


@Controller('roles')
export class RoleController {
  constructor(private service: RoleService) {}

  // @Post()
  // create(@Body() dto: { name: string; permissions: string[] }) {
  //   return this.service.create(dto);
  // }

  // @Get()
  // findAll() {
  //   return this.service.findAll();
  // }

  @Post(':id/permissions')
  assignPermissions(@Param('id') id: string, @Body() permissions: string[]) {
    return this.service.assignPermissions(id, permissions);
  }
}