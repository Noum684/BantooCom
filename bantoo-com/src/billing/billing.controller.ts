import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

@Controller('billing')
export class BillingController {
  constructor(private billingService: BillingService) {}

  // Infos billing (plan, crédits, historique)
  @Get()
  @UseGuards(JwtAuthGuard)
  getBillingInfo(@Req() req: AuthReq) {
    return this.billingService.getBillingInfo(req.user.userId);
  }

  // Initier paiement abonnement
  @Post('subscribe')
  @UseGuards(JwtAuthGuard)
  initiateSubscription(@Req() req: AuthReq, @Body() body: { plan: string }) {
    return this.billingService.initiateSubscription(req.user.userId, body.plan as any);
  }

  // Initier achat pack crédits
  @Post('credits/buy')
  @UseGuards(JwtAuthGuard)
  buyCreditPack(@Req() req: AuthReq, @Body() body: { packId: string }) {
    return this.billingService.initiateCreditPack(req.user.userId, body.packId);
  }

  // Webhook CinetPay (pas de guard JWT — appelé par CinetPay)
  @Post('webhook/cinetpay')
  handleWebhook(@Body() body: any) {
    return this.billingService.handleWebhook(body);
  }

  // Plans disponibles
  @Get('plans')
  getPlans() {
    const { PLANS, SMS_PACKS, WA_PACKS } = require('./billing.service');
    return { plans: PLANS, smsPacks: SMS_PACKS, waPacks: WA_PACKS };
  }
}
