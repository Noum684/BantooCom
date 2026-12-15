import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PERMISSION_CATALOG } from './permissions.catalog';

/** Catalogue en lecture seule : les permissions sont définies dans le code (voir permissions.catalog.ts). */
@Controller('permissions')
@UseGuards(JwtAuthGuard)
export class PermissionsController {
  @Get() catalog() { return PERMISSION_CATALOG; }
}
