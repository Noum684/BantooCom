import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, Res, UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TransactionsService } from './transactions.service';
import { OnlineSalesService } from './online-sales.service';
import { CreateMerchantDto, RefundDto, SaleDto, UpdateMerchantDto } from './dto/transactions.dto';

type AuthReq = Request & { user: { userId: string } };
const num = (v?: string) => (v !== undefined && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);
const uuid = (v?: string) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : undefined);

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(
    private readonly service: TransactionsService,
    private readonly online: OnlineSalesService,
  ) {}

  // Marchands
  @Get('merchants')
  listMerchants(@Req() req: AuthReq) {
    return this.service.listMerchants(req.user.userId);
  }

  @Post('merchants')
  createMerchant(@Req() req: AuthReq, @Body() dto: CreateMerchantDto) {
    return this.service.createMerchant(req.user.userId, dto);
  }

  @Get('merchants/:id')
  getMerchant(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.getMerchant(req.user.userId, id);
  }

  @Patch('merchants/:id')
  updateMerchant(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateMerchantDto) {
    return this.service.updateMerchant(req.user.userId, id, dto);
  }

  @Delete('merchants/:id')
  removeMerchant(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.removeMerchant(req.user.userId, id);
  }

  // Ventes
  @Post('sales')
  sell(@Req() req: AuthReq, @Body() dto: SaleDto) {
    return this.service.sell(req.user.userId, dto);
  }

  // Paiements
  @Get('payments')
  listPayments(
    @Req() req: AuthReq,
    @Query('status') status?: string,
    @Query('method') method?: string,
    @Query('merchantId') merchantId?: string,
    @Query('eventId') eventId?: string,
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listPayments(req.user.userId, {
      status, method, merchantId: uuid(merchantId), eventId: uuid(eventId),
      q: q?.trim() || undefined, page: num(page), limit: num(limit),
    });
  }

  /** Doit rester AVANT payments/:id (sinon « export » serait lu comme un identifiant). */
  @Get('payments/export')
  async exportPayments(
    @Req() req: AuthReq,
    @Res() res: Response,
    @Query('status') status?: string,
    @Query('method') method?: string,
    @Query('merchantId') merchantId?: string,
    @Query('eventId') eventId?: string,
    @Query('q') q?: string,
  ) {
    const csv = await this.service.exportPaymentsCsv(req.user.userId, {
      status, method, merchantId: uuid(merchantId), eventId: uuid(eventId), q: q?.trim() || undefined,
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="paiements-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csv);
  }

  @Get('payments/:id')
  getPayment(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.getPayment(req.user.userId, id);
  }

  /** Revérifie auprès de CinetPay un paiement en ligne resté « en attente ». */
  @Post('payments/:id/verify')
  verify(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.online.verifyPayment(req.user.userId, id);
  }

  @Post('payments/:id/refund')
  refund(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: RefundDto) {
    return this.service.refund(req.user.userId, id, dto);
  }

  // Commissions
  @Get('commissions')
  listCommissions(@Req() req: AuthReq, @Query('status') status?: string, @Query('merchantId') merchantId?: string) {
    return this.service.listCommissions(req.user.userId, { status, merchantId: uuid(merchantId) });
  }

  @Patch('commissions/:id/pay')
  payCommission(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.payCommission(req.user.userId, id);
  }

  @Post('commissions/pay-merchant/:merchantId')
  payMerchant(@Req() req: AuthReq, @Param('merchantId', new ParseUUIDPipe()) merchantId: string) {
    return this.service.payMerchant(req.user.userId, merchantId);
  }

  // Remboursements & statistiques
  @Get('refunds')
  listRefunds(@Req() req: AuthReq) {
    return this.service.listRefunds(req.user.userId);
  }

  @Get('stats')
  stats(@Req() req: AuthReq) {
    return this.service.stats(req.user.userId);
  }
}
