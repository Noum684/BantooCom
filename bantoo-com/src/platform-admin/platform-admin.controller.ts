import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { IsBoolean, IsDateString, IsIn, IsInt, IsOptional, IsString, Max, Min, MaxLength, MinLength } from 'class-validator';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PlatformAdminGuard } from '../auth/guards/platform-admin.guard';
import { PlatformAdminService } from './platform-admin.service';

type AuthReq = Request & { user: { userId: string } };

class StatusDto {
  @IsIn(['active', 'inactive']) status!: 'active' | 'inactive';
  @IsOptional() @IsString() @MaxLength(300) reason?: string;
}
class CreditsDto {
  @IsIn(['sms', 'whatsapp']) channel!: 'sms' | 'whatsapp';
  @IsInt() @Min(-1_000_000) @Max(1_000_000) amount!: number;
  @IsString() @MinLength(3) @MaxLength(300) reason!: string;
}
class PlanDto {
  @IsIn(['free', 'starter', 'business', 'enterprise']) plan!: string;
  @IsOptional() @IsDateString() expiresAt?: string;
}
class AdminFlagDto { @IsBoolean() isPlatformAdmin!: boolean; }

/** Espace administrateur de la plateforme : tout est réservé aux comptes isPlatformAdmin. */
@Controller('admin/platform')
@UseGuards(JwtAuthGuard, PlatformAdminGuard)
export class PlatformAdminController {
  constructor(private s: PlatformAdminService) {}

  @Get('overview') overview(@Query('days') days?: string) { return this.s.overview(days); }

  @Get('users') users(@Query() q: any) { return this.s.users(q); }
  @Get('users/:id') user(@Param('id', ParseUUIDPipe) id: string) { return this.s.userDetail(id); }

  @Patch('users/:id/status')
  status(@Req() r: AuthReq, @Param('id', ParseUUIDPipe) id: string, @Body() b: StatusDto) { return this.s.setStatus(r.user.userId, id, b.status, b.reason); }

  @Post('users/:id/credits')
  credits(@Req() r: AuthReq, @Param('id', ParseUUIDPipe) id: string, @Body() b: CreditsDto) {
    if (!b.amount) return { error: 'Montant nul' };
    return this.s.adjustCredits(r.user.userId, id, b.channel, b.amount, b.reason);
  }

  @Patch('users/:id/plan')
  plan(@Req() r: AuthReq, @Param('id', ParseUUIDPipe) id: string, @Body() b: PlanDto) { return this.s.setPlan(r.user.userId, id, b.plan, b.expiresAt); }

  @Patch('users/:id/admin')
  admin(@Req() r: AuthReq, @Param('id', ParseUUIDPipe) id: string, @Body() b: AdminFlagDto) { return this.s.setAdmin(r.user.userId, id, b.isPlatformAdmin); }

  @Get('purchases') purchases(@Query() q: any) { return this.s.purchasesQuery(q); }

  @Get('purchases/export')
  async export(@Query() q: any, @Res() res: Response) {
    const csv = await this.s.purchasesCsv(q);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="achats-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csv);
  }

  @Post('purchases/:id/recheck')
  recheck(@Req() r: AuthReq, @Param('id', ParseUUIDPipe) id: string) { return this.s.recheckPurchase(r.user.userId, id); }

  @Get('activity') activity(@Query() q: any) { return this.s.activity(q); }
  @Get('activity/actions') actions() { return this.s.activityActions(); }
}
