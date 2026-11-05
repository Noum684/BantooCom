import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LegalService } from './legal.service';
import { AcceptConsentDto } from './dto/accept-consent.dto';

type AuthReq = Request & { user: { userId: string } };

@Controller('legal')
@UseGuards(JwtAuthGuard)
export class LegalController {
  constructor(private readonly legal: LegalService) {}

  /** L'utilisateur a-t-il accepté la version courante des documents ? */
  @Get('consent')
  status(@Req() req: AuthReq) {
    return this.legal.status(req.user.userId);
  }

  @Post('consent')
  accept(@Req() req: AuthReq, @Body() dto: AcceptConsentDto) {
    return this.legal.accept(req.user.userId, dto, req.ip, req.headers['user-agent']);
  }
}
