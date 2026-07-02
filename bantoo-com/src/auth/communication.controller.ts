import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { SmsService } from './services/sms.service';
import { WhatsAppService } from './services/whatsApp.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('communication')
@UseGuards(JwtAuthGuard)
export class CommunicationController {
  constructor(
    private smsService: SmsService,
    private waService: WhatsAppService,
  ) {}

  @Post('sms')
  sendSms(@Req() req, @Body() body) {
    return this.smsService.sendSms(
      req.user,
      body.phone,
      body.message,
    );
  }

  @Post('whatsapp')
  sendWhatsApp(@Req() req, @Body() body) {
    return this.waService.sendMessage(
      req.user,
      body.phone,
      body.message,
    );
  }
}