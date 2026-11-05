import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
    constructor(private settingsService: SettingsService) { }

    @Get('company')
    getCompany(@Req() req: AuthReq) {
        return this.settingsService.getCompany(req.user.userId);
    }

    @Patch('company')
    updateCompany(@Req() req: AuthReq, @Body() body: any) {
        return this.settingsService.updateCompany(req.user.userId, body);
    }

    @Get('profile')
    getProfile(@Req() req: AuthReq) {
        return this.settingsService.getProfile(req.user.userId);
    }

    @Patch('profile')
    updateProfile(@Req() req: AuthReq, @Body() body: any) {
        return this.settingsService.updateProfile(req.user.userId, body);
    }

    @Patch('password')
    changePassword(@Req() req: AuthReq, @Body() body: { currentPassword: string; newPassword: string }) {
        return this.settingsService.changePassword(req.user.userId, body.currentPassword, body.newPassword);
    }
}
