import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PlatformAdminGuard } from '../../auth/guards/platform-admin.guard';
import { OrangeAuthService } from './orange-auth.service';
import { OrangeSmsService } from './orange-sms.service';

/** Contrôle de la connexion Orange (administrateurs de la plateforme uniquement). */
@Controller('admin/orange')
@UseGuards(JwtAuthGuard, PlatformAdminGuard)
export class OrangeAdminController {
  constructor(private auth: OrangeAuthService, private sms: OrangeSmsService) { }

  /** Le jeton OAuth est-il obtenu et valide ? (le jeton n'est jamais renvoyé) */
  @Get('status') 
  async status() {
    const status = await this.auth.status();
    return { ...status, contracts: status.ok ? await this.sms.contracts() : null };
  }

  /** Force l'obtention d'un nouveau jeton (après changement d'identifiants par exemple). */
  @Post('refresh')
  refresh() {
    return this.auth.status(true);
  }
}
