import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { TwoFactorService } from './two-factor.service';
import { CodeDto, DisableTwoFactorDto } from './dto/two-factor.dto';

type AuthReq = Request & { user: { userId: string } };

/** Gestion de la double authentification (TOTP) du compte connecté. L'étape de connexion est dans AuthController (POST /auth/2fa/login). */
@Controller('auth/2fa')
@UseGuards(JwtAuthGuard)
export class TwoFactorController {
  constructor(private readonly service: TwoFactorService) {}

  @Get('status')
  status(@Req() req: AuthReq) {
    return this.service.status(req.user.userId);
  }

  @Post('setup')
  setup(@Req() req: AuthReq) {
    return this.service.setup(req.user.userId);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('enable')
  enable(@Req() req: AuthReq, @Body() dto: CodeDto) {
    return this.service.enable(req.user.userId, dto.code);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('disable')
  disable(@Req() req: AuthReq, @Body() dto: DisableTwoFactorDto) {
    return this.service.disable(req.user.userId, dto.password, dto.code);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('backup-codes')
  backupCodes(@Req() req: AuthReq, @Body() dto: CodeDto) {
    return this.service.regenerateBackupCodes(req.user.userId, dto.code);
  }
}
