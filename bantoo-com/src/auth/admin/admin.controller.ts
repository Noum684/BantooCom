import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private service: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.service.getStats();
  }

  @Get('my-stats')
  getMyStats(@Req() req: AuthReq) {
    return this.service.getUserStats(req.user.userId);
  }
}