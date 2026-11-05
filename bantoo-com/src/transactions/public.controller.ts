import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { OnlineSalesService } from './online-sales.service';
import { CheckoutDto } from './dto/transactions.dto';
import { RateLimitGuard } from './rate-limit.guard';

/** Routes publiques (sans compte) : page de vente d'un évènement, achat, suivi de commande, webhook CinetPay. */
@Controller('public')
export class PublicController {
  constructor(private readonly online: OnlineSalesService) {}

  @Get('events/:id')
  event(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.online.publicEvent(id);
  }

  @Post('events/:id/checkout')
  @UseGuards(RateLimitGuard)
  checkout(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: CheckoutDto) {
    return this.online.checkout(id, dto);
  }

  @Get('orders/:id')
  order(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.online.order(id);
  }

  @Post('webhook/cinetpay')
  @HttpCode(200)
  webhook(@Body() body: any) {
    return this.online.handleWebhook(body);
  }

  /** CinetPay teste parfois l'URL de notification en GET. */
  @Get('webhook/cinetpay')
  ping() {
    return { status: 'ok' };
  }
}
