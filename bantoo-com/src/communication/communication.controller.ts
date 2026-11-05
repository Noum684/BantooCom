import { Body, Controller, ForbiddenException, Post, Req, UseGuards } from '@nestjs/common';
import { CommunicationService } from './communication.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BillingService } from '../billing/billing.service';

type AuthReq = Request & { user: { userId: string } };

@Controller('communication')
@UseGuards(JwtAuthGuard)
export class CommunicationController {
  constructor(
    private readonly service: CommunicationService,
    private readonly billingService: BillingService,
  ) { }

  @Post('sms')
  async sendSms(@Body() body: { phone: string; message: string }, @Req() req: AuthReq) {
    const hasCredits = await this.billingService.checkCreditsOnly(req.user.userId, 'sms');
    if (!hasCredits) throw new ForbiddenException('Crédits SMS insuffisants. Rechargez sur /billing.');
    const result = await this.service.sendSms(body.phone, body.message);
    if (result.success) await this.billingService.deductCredits(req.user.userId, 'sms', 1);
    return result;
  }

  @Post('whatsapp')
  async sendWhatsApp(@Body() body: { phone: string; message: string }, @Req() req: AuthReq) {
    const hasCredits = await this.billingService.checkCreditsOnly(req.user.userId, 'whatsapp');
    if (!hasCredits) throw new ForbiddenException('Crédits WhatsApp insuffisants. Rechargez sur /billing.');
    const result = await this.service.sendWhatsApp(body.phone, body.message);
    if (result.success) await this.billingService.deductCredits(req.user.userId, 'whatsapp', 1);
    return result;
  }
}

