import { Body, Controller, ForbiddenException, Post, Req, UseGuards } from '@nestjs/common';
import { IsString, Length } from 'class-validator';
import { Request } from 'express';
import { CommunicationService } from './communication.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BillingService } from '../billing/billing.service';

type AuthReq = Request & { user: { userId: string } };

export class SendMessageDto {
  @IsString() @Length(6, 20)
  phone!: string;

  @IsString() @Length(1, 1000)
  message!: string;
}

@Controller('communication')
@UseGuards(JwtAuthGuard)
export class CommunicationController {
  constructor(
    private readonly service: CommunicationService,
    private readonly billingService: BillingService,
  ) { }

  /**
   * Le crédit est RETIRÉ AVANT l'envoi (opération atomique) puis rendu si l'envoi échoue.
   * Avant : vérifier puis envoyer puis déduire — plusieurs envois simultanés dépassaient le solde.
   */
  @Post('sms')
  async sendSms(@Body() body: SendMessageDto, @Req() req: AuthReq) {
    const userId = req.user.userId;
    if (!(await this.billingService.checkAndDeductCredits(userId, 'sms', 1))) {
      throw new ForbiddenException('Crédits SMS insuffisants. Rechargez sur /billing.');
    }
    try {
      return await this.service.sendSms(body.phone, body.message);
    } catch (e) {
      await this.billingService.deductCredits(userId, 'sms', 1);
      throw e;
    }
  }

  @Post('whatsapp')
  async sendWhatsApp(@Body() body: SendMessageDto, @Req() req: AuthReq) {
    const userId = req.user.userId;
    if (!(await this.billingService.checkAndDeductCredits(userId, 'whatsapp', 1))) {
      throw new ForbiddenException('Crédits WhatsApp insuffisants. Rechargez sur /billing.');
    }
    
    try {
      return await this.service.sendWhatsApp(body.phone, body.message);
    } catch (e) {
      await this.billingService.deductCredits(userId, 'whatsapp', 1);
      throw e;
    }
  }
}
