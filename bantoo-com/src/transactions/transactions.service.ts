import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { Merchant } from './entities/merchant.entity';
import { Payment } from './entities/payment.entity';
import { Commission } from './entities/commission.entity';
import { Refund } from './entities/refund.entity';
import { CreateMerchantDto, RefundDto, SaleDto, UpdateMerchantDto } from './dto/transactions.dto';
import { Ticket } from '../ticketing/entities/ticket.entity';
import { TicketEvent } from '../ticketing/entities/ticket-event.entity';
import { generateTicketCode } from '../ticketing/ticket-code';
import { heldCount } from '../ticketing/availability';
import { CompanyScope } from '../common/company-scope.service';
import { AuditService } from '../audit/audit.service';

const SOLD = ['valid', 'used'];
const paymentRef = () => `PAY-${randomBytes(5).toString('hex').toUpperCase()}`;

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Merchant) private merchants: Repository<Merchant>,
    @InjectRepository(Payment) private payments: Repository<Payment>,
    @InjectRepository(Commission) private commissions: Repository<Commission>,
    @InjectRepository(Refund) private refunds: Repository<Refund>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    @InjectRepository(TicketEvent) private events: Repository<TicketEvent>,
    private dataSource: DataSource,
    private scope: CompanyScope,
    private audit: AuditService,
  ) {}

  // ───────────────────────── Marchands ─────────────────────────
  async listMerchants(userId: string) {
    const companyId = await this.scope.companyId(userId);
    const list = await this.merchants.find({ where: { companyId }, order: { name: 'ASC' } });
    const stats: any[] = await this.payments.query(
      `SELECT p."merchantId" AS id, COUNT(*) FILTER (WHERE p.status = 'succeeded')::int AS sales,
              COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'succeeded'), 0)::bigint AS revenue
         FROM payments p WHERE p."companyId" = $1 AND p."merchantId" IS NOT NULL GROUP BY p."merchantId"`,
      [companyId],
    );
    const due: any[] = await this.commissions.query(
      `SELECT "merchantId" AS id, COALESCE(SUM(amount), 0)::bigint AS due
         FROM commissions WHERE "companyId" = $1 AND status = 'due' GROUP BY "merchantId"`,
      [companyId],
    );
    const s = new Map(stats.map((r) => [r.id, r]));
    const d = new Map(due.map((r) => [r.id, Number(r.due)]));
    return list.map((m) => ({
      ...m,
      sales: s.get(m.id)?.sales ?? 0,
      revenue: Number(s.get(m.id)?.revenue ?? 0),
      commissionDue: d.get(m.id) ?? 0,
    }));
  }

  private async merchantOf(companyId: string, id: string) {
    const m = await this.merchants.findOne({ where: { id, companyId } });
    if (!m) throw new NotFoundException('Marchand introuvable');
    return m;
  }

  async createMerchant(userId: string, dto: CreateMerchantDto) {
    const { companyId } = await this.scope.requireAdmin(userId);
    return this.merchants.save(
      this.merchants.create({
        companyId, name: dto.name, phone: dto.phone ?? null, email: dto.email ?? null,
        commissionRate: dto.commissionRate, status: 'active',
      }),
    );
  }

  async getMerchant(userId: string, id: string) {
    const companyId = await this.scope.companyId(userId);
    const merchant = await this.merchantOf(companyId, id);
    const [agg] = await this.payments.query(
      `SELECT COUNT(*) FILTER (WHERE status = 'succeeded')::int AS sales,
              COALESCE(SUM(amount) FILTER (WHERE status = 'succeeded'), 0)::bigint AS revenue
         FROM payments WHERE "companyId" = $1 AND "merchantId" = $2`,
      [companyId, id],
    );
    const comm = await this.commissions.query(
      `SELECT status, COALESCE(SUM(amount), 0)::bigint AS total FROM commissions
        WHERE "companyId" = $1 AND "merchantId" = $2 GROUP BY status`,
      [companyId, id],
    );
    const byStatus = Object.fromEntries(comm.map((c: any) => [c.status, Number(c.total)]));
    const recent = await this.payments.find({ where: { companyId, merchantId: id }, order: { createdAt: 'DESC' }, take: 10 });
    return {
      ...merchant,
      sales: agg.sales,
      revenue: Number(agg.revenue),
      commissionDue: byStatus['due'] ?? 0,
      commissionPaid: byStatus['paid'] ?? 0,
      recentPayments: recent,
    };
  }

  async updateMerchant(userId: string, id: string, dto: UpdateMerchantDto) {
    const { companyId } = await this.scope.requireAdmin(userId);
    const m = await this.merchantOf(companyId, id);
    if (dto.name !== undefined) m.name = dto.name;
    if (dto.phone !== undefined) m.phone = dto.phone || null;
    if (dto.email !== undefined) m.email = dto.email || null;
    if (dto.commissionRate !== undefined) m.commissionRate = dto.commissionRate; // n'affecte que les ventes futures
    if (dto.status !== undefined) m.status = dto.status;
    return this.merchants.save(m);
  }

  async removeMerchant(userId: string, id: string) {
    const { companyId } = await this.scope.requireAdmin(userId);
    const m = await this.merchantOf(companyId, id);
    if (await this.payments.count({ where: { companyId, merchantId: id } })) {
      throw new BadRequestException('Ce marchand a des ventes : suspendez-le plutôt que de le supprimer');
    }
    await this.merchants.remove(m);
    return { message: 'Marchand supprimé' };
  }

  // ───────────────────────── Vente de tickets ─────────────────────────
  /**
   * Vend `quantity` tickets : ticket(s) + paiement + commission, en UNE transaction.
   * L'évènement est verrouillé pendant le calcul des places restantes (pas de survente).
   */
  async sell(userId: string, dto: SaleDto) {
    const companyId = await this.scope.companyId(userId);

    const merchant = dto.merchantId
      ? await this.merchants.findOne({ where: { id: dto.merchantId, companyId } })
      : null;
    if (dto.merchantId && (!merchant || merchant.status !== 'active')) {
      throw new BadRequestException('Marchand introuvable ou suspendu');
    }

    const result = await this.dataSource.transaction(async (m) => {
      const event = await m
        .getRepository(TicketEvent)
        .createQueryBuilder('e')
        .setLock('pessimistic_write')
        .where('e.id = :id AND e.companyId = :companyId', { id: dto.eventId, companyId })
        .getOne();
      if (!event) throw new NotFoundException('Évènement introuvable');
      if (event.status !== 'published') throw new BadRequestException("Cet évènement n'est pas ouvert à la vente");

      if (event.capacity > 0) {
        const left = event.capacity - (await heldCount(m, event.id));
        if (dto.quantity > left) {
          throw new BadRequestException(left <= 0 ? 'Évènement complet' : `Il ne reste que ${left} place(s)`);
        }
      }

      const amount = event.price * dto.quantity;
      let payment: Payment | null = null;
      if (amount > 0) {
        payment = await m.getRepository(Payment).save(
          m.getRepository(Payment).create({
            companyId, reference: paymentRef(), eventId: event.id,
            merchantId: merchant?.id ?? null, payerName: dto.holderName, payerPhone: dto.holderPhone ?? null,
            amount, quantity: dto.quantity, currency: event.currency,
            method: dto.method ?? 'cash', externalRef: dto.externalRef ?? null,
            status: 'succeeded', createdById: userId,
          }),
        );
      }

      const ticketRepo = m.getRepository(Ticket);
      const tickets: Ticket[] = [];
      for (let i = 0; i < dto.quantity; i++) {
        tickets.push(
          await ticketRepo.save(
            ticketRepo.create({
              companyId, eventId: event.id, code: generateTicketCode(),
              holderName: dto.holderName, holderPhone: dto.holderPhone ?? null, holderEmail: dto.holderEmail ?? null,
              price: event.price, status: 'valid', merchantId: merchant?.id ?? null, paymentId: payment?.id ?? null,
            }),
          ),
        );
      }

      let commission: Commission | null = null;
      if (payment && merchant && merchant.commissionRate > 0) {
        commission = await m.getRepository(Commission).save(
          m.getRepository(Commission).create({
            companyId, merchantId: merchant.id, paymentId: payment.id, rate: merchant.commissionRate,
            amount: Math.round((payment.amount * merchant.commissionRate) / 100), status: 'due',
          }),
        );
      }
      return { payment, tickets, commission };
    });

    await this.audit.log(userId, 'ticket.sell', {
      eventId: dto.eventId, quantity: dto.quantity, paymentId: result.payment?.id ?? null,
    });
    return result;
  }

  // ───────────────────────── Paiements ─────────────────────────
  async listPayments(
    userId: string,
    f: { status?: string; method?: string; merchantId?: string; eventId?: string; q?: string; page?: number; limit?: number },
  ) {
    const companyId = await this.scope.companyId(userId);
    const page = Math.max(f.page ?? 1, 1);
    const limit = Math.min(Math.max(f.limit ?? 20, 1), 100);

    const [items, total] = await this.filteredPayments(companyId, f)
      .orderBy('p.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const [merchantNames, eventTitles] = await Promise.all([
      this.namesOf(this.merchants, items.map((p) => p.merchantId)),
      this.namesOf(this.events, items.map((p) => p.eventId), 'title'),
    ]);
    return {
      items: items.map((p) => ({
        ...p,
        merchantName: p.merchantId ? merchantNames.get(p.merchantId) ?? null : null,
        eventTitle: p.eventId ? eventTitles.get(p.eventId) ?? null : null,
      })),
      total, page, limit,
    };
  }

  private filteredPayments(
    companyId: string,
    f: { status?: string; method?: string; merchantId?: string; eventId?: string; q?: string },
  ) {
    const qb = this.payments.createQueryBuilder('p').where('p.companyId = :companyId', { companyId });
    if (f.status) qb.andWhere('p.status = :status', { status: f.status });
    if (f.method) qb.andWhere('p.method = :method', { method: f.method });
    if (f.merchantId) qb.andWhere('p.merchantId = :merchantId', { merchantId: f.merchantId });
    if (f.eventId) qb.andWhere('p.eventId = :eventId', { eventId: f.eventId });
    if (f.q) {
      qb.andWhere('(p.reference ILIKE :q OR p.payerName ILIKE :q OR p.payerPhone ILIKE :q OR p.externalRef ILIKE :q)', {
        q: `%${f.q}%`,
      });
    }
    return qb;
  }

  /** Export CSV (séparateur « ; », BOM UTF-8 : s'ouvre directement dans Excel). Max 5 000 lignes. */
  async exportPaymentsCsv(
    userId: string,
    f: { status?: string; method?: string; merchantId?: string; eventId?: string; q?: string },
  ): Promise<string> {
    const companyId = await this.scope.companyId(userId);
    const rows = await this.filteredPayments(companyId, f).orderBy('p.createdAt', 'DESC').take(5000).getMany();
    const [merchants, events] = await Promise.all([
      this.namesOf(this.merchants, rows.map((p) => p.merchantId)),
      this.namesOf(this.events, rows.map((p) => p.eventId), 'title'),
    ]);

    // Les cellules commençant par = + - @ sont neutralisées (injection de formules dans Excel).
    const cell = (v: unknown) => {
      const t = String(v ?? '');
      return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`;
    };
    const head = ['Référence', 'Date', 'Évènement', 'Client', 'Téléphone', 'Marchand', 'Mode', 'Montant', 'Devise', 'Statut', 'Réf. opérateur', 'Source'];
    const lines = rows.map((p) =>
      [
        p.reference, new Date(p.createdAt).toISOString().replace('T', ' ').slice(0, 19),
        p.eventId ? events.get(p.eventId) : '', p.payerName, p.payerPhone,
        p.merchantId ? merchants.get(p.merchantId) : '', p.method, p.amount, p.currency, p.status,
        p.externalRef, p.source,
      ].map(cell).join(';'),
    );
    return '\uFEFF' + [head.map(cell).join(';'), ...lines].join('\r\n');
  }

  private async namesOf(repo: Repository<any>, ids: (string | null)[], field = 'name') {
    const uniq = [...new Set(ids.filter(Boolean))] as string[];
    if (!uniq.length) return new Map<string, string>();
    const rows = await repo.find({ where: { id: In(uniq) } });
    return new Map<string, string>(rows.map((r) => [r.id, r[field]]));
  }

  async getPayment(userId: string, id: string) {
    const companyId = await this.scope.companyId(userId);
    const payment = await this.payments.findOne({ where: { id, companyId } });
    if (!payment) throw new NotFoundException('Paiement introuvable');
    const [tickets, commission, refunds, merchant, event] = await Promise.all([
      this.tickets.find({ where: { paymentId: id, companyId }, order: { createdAt: 'ASC' } }),
      this.commissions.findOne({ where: { paymentId: id, companyId } }),
      this.refunds.find({ where: { paymentId: id, companyId }, order: { createdAt: 'DESC' } }),
      payment.merchantId ? this.merchants.findOne({ where: { id: payment.merchantId, companyId } }) : null,
      payment.eventId ? this.events.findOne({ where: { id: payment.eventId, companyId } }) : null,
    ]);
    return {
      ...payment,
      merchantName: merchant?.name ?? null,
      eventTitle: event?.title ?? null,
      tickets, commission, refunds,
    };
  }

  /** Remboursement total : paiement, tickets et commission sont mis à jour ensemble. */
  async refund(userId: string, id: string, dto: RefundDto) {
    const { companyId } = await this.scope.requireAdmin(userId);

    const outcome = await this.dataSource.transaction(async (m) => {
      const payment = await m.getRepository(Payment).findOne({ where: { id, companyId } });
      if (!payment) throw new NotFoundException('Paiement introuvable');
      if (payment.status === 'refunded') throw new BadRequestException('Ce paiement est déjà remboursé');
      if (payment.status !== 'succeeded') throw new BadRequestException("Seul un paiement réussi peut être remboursé");

      const used = await m.getRepository(Ticket).count({ where: { paymentId: id, status: 'used' } });
      if (used) throw new BadRequestException(`${used} ticket(s) ont déjà été utilisés : remboursement impossible`);

      // Bascule atomique : un double clic ne rembourse qu'une fois.
      const flipped = await m.getRepository(Payment).update(
        { id, companyId, status: 'succeeded' },
        { status: 'refunded', refundedAt: new Date() },
      );
      if (!flipped.affected) throw new BadRequestException('Ce paiement est déjà remboursé');

      await m.getRepository(Ticket).update({ paymentId: id, status: 'valid' }, { status: 'refunded' });
      await m.getRepository(Commission).update({ paymentId: id, status: 'due' }, { status: 'cancelled' });
      const paidCommission = await m.getRepository(Commission).count({ where: { paymentId: id, status: 'paid' } });

      const refund = await m.getRepository(Refund).save(
        m.getRepository(Refund).create({
          companyId, paymentId: id, amount: payment.amount, reason: dto.reason ?? null, createdById: userId,
        }),
      );
      return { refund, commissionAlreadyPaid: paidCommission > 0 };
    });

    await this.audit.log(userId, 'payment.refund', { paymentId: id, amount: outcome.refund.amount });
    return outcome;
  }

  // ───────────────────────── Commissions ─────────────────────────
  async listCommissions(userId: string, f: { status?: string; merchantId?: string }) {
    const companyId = await this.scope.companyId(userId);
    const qb = this.commissions.createQueryBuilder('c').where('c.companyId = :companyId', { companyId });
    if (f.status) qb.andWhere('c.status = :status', { status: f.status });
    if (f.merchantId) qb.andWhere('c.merchantId = :merchantId', { merchantId: f.merchantId });
    const items = await qb.orderBy('c.createdAt', 'DESC').take(200).getMany();

    const [names, pays] = await Promise.all([
      this.namesOf(this.merchants, items.map((c) => c.merchantId)),
      items.length
        ? this.payments.find({ where: { id: In(items.map((c) => c.paymentId)) } })
        : Promise.resolve([] as Payment[]),
    ]);
    const payById = new Map(pays.map((p) => [p.id, p]));
    return items.map((c) => ({
      ...c,
      merchantName: names.get(c.merchantId) ?? null,
      paymentReference: payById.get(c.paymentId)?.reference ?? null,
      saleAmount: payById.get(c.paymentId)?.amount ?? null,
    }));
  }

  async payCommission(userId: string, id: string) {
    const { companyId } = await this.scope.requireAdmin(userId);
    const r = await this.commissions.update({ id, companyId, status: 'due' }, { status: 'paid', paidAt: new Date() });
    if (!r.affected) throw new BadRequestException("Cette commission n'existe pas ou n'est plus due");
    await this.audit.log(userId, 'commission.pay', { commissionId: id });
    return this.commissions.findOneByOrFail({ id });
  }

  /** Solde toutes les commissions dues d'un marchand. */
  async payMerchant(userId: string, merchantId: string) {
    const { companyId } = await this.scope.requireAdmin(userId);
    await this.merchantOf(companyId, merchantId);
    const [{ total, count }] = await this.commissions.query(
      `SELECT COALESCE(SUM(amount), 0)::bigint AS total, COUNT(*)::int AS count
         FROM commissions WHERE "companyId" = $1 AND "merchantId" = $2 AND status = 'due'`,
      [companyId, merchantId],
    );
    if (!count) throw new BadRequestException('Aucune commission due pour ce marchand');
    await this.commissions.update({ companyId, merchantId, status: 'due' }, { status: 'paid', paidAt: new Date() });
    await this.audit.log(userId, 'commission.pay_merchant', { merchantId, total: Number(total), count });
    return { count, total: Number(total) };
  }

  // ───────────────────────── Remboursements ─────────────────────────
  async listRefunds(userId: string) {
    const companyId = await this.scope.companyId(userId);
    const items = await this.refunds.find({ where: { companyId }, order: { createdAt: 'DESC' }, take: 200 });
    const pays = items.length ? await this.payments.find({ where: { id: In(items.map((r) => r.paymentId)) } }) : [];
    const byId = new Map(pays.map((p) => [p.id, p]));
    return items.map((r) => ({
      ...r,
      paymentReference: byId.get(r.paymentId)?.reference ?? null,
      payerName: byId.get(r.paymentId)?.payerName ?? null,
    }));
  }

  // ───────────────────────── Statistiques ─────────────────────────
  async stats(userId: string) {
    const companyId = await this.scope.companyId(userId);
    const [t] = await this.payments.query(
      `SELECT COALESCE(SUM(amount) FILTER (WHERE status = 'succeeded'), 0)::bigint AS revenue,
              COALESCE(SUM(amount) FILTER (WHERE status = 'refunded'), 0)::bigint AS refunded,
              COUNT(*) FILTER (WHERE status = 'succeeded')::int AS payments
         FROM payments WHERE "companyId" = $1`,
      [companyId],
    );
    const comm = await this.commissions.query(
      `SELECT status, COALESCE(SUM(amount), 0)::bigint AS total FROM commissions WHERE "companyId" = $1 GROUP BY status`,
      [companyId],
    );
    const c = Object.fromEntries(comm.map((r: any) => [r.status, Number(r.total)]));
    const daily = await this.payments.query(
      `SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, COALESCE(SUM(amount), 0)::bigint AS revenue
         FROM payments WHERE "companyId" = $1 AND status = 'succeeded' AND "createdAt" >= now() - interval '14 days'
        GROUP BY 1 ORDER BY 1`,
      [companyId],
    );
    const byMethod = await this.payments.query(
      `SELECT method, COALESCE(SUM(amount), 0)::bigint AS total FROM payments
        WHERE "companyId" = $1 AND status = 'succeeded' GROUP BY method ORDER BY total DESC`,
      [companyId],
    );
    return {
      revenue: Number(t.revenue),
      refunded: Number(t.refunded),
      net: Number(t.revenue),
      payments: t.payments,
      commissionDue: c['due'] ?? 0,
      commissionPaid: c['paid'] ?? 0,
      daily: daily.map((d: any) => ({ day: d.day, revenue: Number(d.revenue) })),
      byMethod: byMethod.map((m: any) => ({ method: m.method, total: Number(m.total) })),
    };
  }
}
