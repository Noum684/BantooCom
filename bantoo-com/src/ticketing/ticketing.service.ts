import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketEvent } from './entities/ticket-event.entity';
import { Ticket } from './entities/ticket.entity';
import { ScanResult, TicketScan } from './entities/ticket-scan.entity';
import { CreateEventDto, ScanDto, UpdateEventDto } from './dto/ticketing.dto';
import { CompanyScope } from '../common/company-scope.service';
import { CommunicationService } from '../communication/communication.service';
import { BillingService } from '../billing/billing.service';
import { AuditService } from '../audit/audit.service';

const SOLD = ['valid', 'used'];

@Injectable()
export class TicketingService {
  constructor(
    @InjectRepository(TicketEvent) private events: Repository<TicketEvent>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    @InjectRepository(TicketScan) private scans: Repository<TicketScan>,
    private scope: CompanyScope,
    private communication: CommunicationService,
    private billing: BillingService,
    private audit: AuditService,
  ) {}

  // ───────────────────────── Évènements ─────────────────────────
  async listEvents(userId: string, status?: string) {
    const companyId = await this.scope.companyId(userId);
    const qb = this.events.createQueryBuilder('e').where('e.companyId = :companyId', { companyId });
    if (status) qb.andWhere('e.status = :status', { status });
    const events = await qb.orderBy('e.startsAt', 'DESC').getMany();

    const rows: { eventId: string; sold: string; used: string; reserved: string }[] = await this.tickets
      .createQueryBuilder('t')
      .select('t.eventId', 'eventId')
      .addSelect(`COUNT(*) FILTER (WHERE t.status IN ('valid','used'))`, 'sold')
      .addSelect(`COUNT(*) FILTER (WHERE t.status = 'used')`, 'used')
      .addSelect(`COUNT(*) FILTER (WHERE t.status = 'reserved' AND t."reservedUntil" > now())`, 'reserved')
      .where('t.companyId = :companyId AND t.status IN (:...held)', { companyId, held: [...SOLD, 'reserved'] })
      .groupBy('t.eventId')
      .getRawMany();
    const byEvent = new Map(rows.map((r) => [r.eventId, r]));

    return events.map((e) => {
      const r = byEvent.get(e.id);
      const sold = Number(r?.sold ?? 0);
      const reserved = Number(r?.reserved ?? 0);
      return {
        ...e,
        sold,
        used: Number(r?.used ?? 0),
        reserved,
        remaining: e.capacity > 0 ? Math.max(e.capacity - sold - reserved, 0) : null,
      };
    });
  }

  private async eventOf(companyId: string, id: string) {
    const e = await this.events.findOne({ where: { id, companyId } });
    if (!e) throw new NotFoundException('Évènement introuvable');
    return e;
  }

  async getEvent(userId: string, id: string) {
    const companyId = await this.scope.companyId(userId);
    const e = await this.eventOf(companyId, id);
    const [{ sold, used, reserved }] = await this.tickets.query(
      `SELECT COUNT(*) FILTER (WHERE status IN ('valid','used'))::int AS sold,
              COUNT(*) FILTER (WHERE status = 'used')::int AS used,
              COUNT(*) FILTER (WHERE status = 'reserved' AND "reservedUntil" > now())::int AS reserved
         FROM tickets WHERE "eventId" = $1`,
      [id],
    );
    return { ...e, sold, used, reserved, remaining: e.capacity > 0 ? Math.max(e.capacity - sold - reserved, 0) : null };
  }

  private checkDates(startsAt?: string | Date, endsAt?: string | Date | null) {
    if (startsAt && endsAt && new Date(endsAt) < new Date(startsAt)) {
      throw new BadRequestException("La fin de l'évènement doit être après son début");
    }
  }

  async createEvent(userId: string, dto: CreateEventDto) {
    const companyId = await this.scope.companyId(userId);
    this.checkDates(dto.startsAt, dto.endsAt);
    const saved = await this.events.save(
      this.events.create({
        companyId,
        title: dto.title,
        description: dto.description ?? null,
        venue: dto.venue ?? null,
        startsAt: new Date(dto.startsAt),
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        capacity: dto.capacity ?? 0,
        price: dto.price ?? 0,
        status: dto.status ?? 'published',
        createdById: userId,
      }),
    );
    await this.audit.log(userId, 'event.create', { eventId: saved.id, title: saved.title });
    return saved;
  }

  async updateEvent(userId: string, id: string, dto: UpdateEventDto) {
    const companyId = await this.scope.companyId(userId);
    const e = await this.eventOf(companyId, id);

    const startsAt = dto.startsAt ?? e.startsAt;
    const endsAt = dto.endsAt !== undefined ? dto.endsAt : e.endsAt;
    this.checkDates(startsAt, endsAt);

    if (dto.capacity !== undefined && dto.capacity > 0) {
      const sold = await this.tickets.count({ where: SOLD.map((s) => ({ eventId: id, status: s as any })) });
      if (dto.capacity < sold) {
        throw new BadRequestException(`${sold} tickets sont déjà vendus : la capacité ne peut pas être inférieure`);
      }
    }
    if (dto.title !== undefined) e.title = dto.title;
    if (dto.description !== undefined) e.description = dto.description || null;
    if (dto.venue !== undefined) e.venue = dto.venue || null;
    if (dto.startsAt !== undefined) e.startsAt = new Date(dto.startsAt);
    if (dto.endsAt !== undefined) e.endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    if (dto.capacity !== undefined) e.capacity = dto.capacity;
    if (dto.price !== undefined) e.price = dto.price;
    if (dto.status !== undefined) e.status = dto.status;
    return this.events.save(e);
  }

  async deleteEvent(userId: string, id: string) {
    const { companyId } = await this.scope.requireAdmin(userId);
    const e = await this.eventOf(companyId, id);
    if (await this.tickets.count({ where: { eventId: id } })) {
      throw new BadRequestException("Des tickets existent pour cet évènement : annulez-le plutôt que de le supprimer");
    }
    await this.events.remove(e);
    await this.audit.log(userId, 'event.delete', { eventId: id });
    return { message: 'Évènement supprimé' };
  }

  // ───────────────────────── Tickets ─────────────────────────
  async listTickets(
    userId: string,
    f: { eventId?: string; status?: string; q?: string; page?: number; limit?: number },
  ) {
    const companyId = await this.scope.companyId(userId);
    const page = Math.max(f.page ?? 1, 1);
    const limit = Math.min(Math.max(f.limit ?? 20, 1), 100);

    const qb = this.tickets
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.event', 'e')
      .where('t.companyId = :companyId', { companyId });
    if (f.eventId) qb.andWhere('t.eventId = :eventId', { eventId: f.eventId });
    if (f.status) qb.andWhere('t.status = :status', { status: f.status });
    if (f.q) {
      qb.andWhere('(t.holderName ILIKE :q OR t.code ILIKE :q OR t.holderPhone ILIKE :q)', { q: `%${f.q}%` });
    }
    const [items, total] = await qb
      .orderBy('t.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit };
  }

  private async ticketOf(companyId: string, id: string) {
    const t = await this.tickets.findOne({ where: { id, companyId }, relations: ['event'] });
    if (!t) throw new NotFoundException('Ticket introuvable');
    return t;
  }

  async getTicket(userId: string, id: string) {
    const companyId = await this.scope.companyId(userId);
    const ticket = await this.ticketOf(companyId, id);
    const scans = await this.scans.find({ where: { companyId, ticketId: id }, order: { scannedAt: 'DESC' }, take: 20 });
    return { ...ticket, scans };
  }

  async cancelTicket(userId: string, id: string) {
    const companyId = await this.scope.companyId(userId);
    const t = await this.ticketOf(companyId, id);
    if (t.paymentId) {
      throw new BadRequestException('Ce ticket est payé : utilisez un remboursement (Transactions → Paiements)');
    }
    const r = await this.tickets.update({ id, companyId, status: 'valid' }, { status: 'cancelled' });
    if (!r.affected) throw new BadRequestException('Seul un ticket valide peut être annulé');
    await this.audit.log(userId, 'ticket.cancel', { ticketId: id });
    return this.ticketOf(companyId, id);
  }

  /** Envoie le code du ticket au porteur (SMS / WhatsApp) — consomme 1 crédit. */
  async sendTicket(userId: string, id: string, channel: 'sms' | 'whatsapp') {
    const companyId = await this.scope.companyId(userId);
    const t = await this.ticketOf(companyId, id);
    if (t.status !== 'valid') throw new BadRequestException("Seul un ticket valide peut être envoyé");
    if (!t.holderPhone) throw new BadRequestException("Ce ticket n'a pas de numéro de téléphone");

    if (!(await this.billing.checkCreditsOnly(userId, channel))) {
      throw new ForbiddenException(`Crédits ${channel === 'sms' ? 'SMS' : 'WhatsApp'} insuffisants. Rechargez sur /billing.`);
    }
    const date = new Date(t.event.startsAt).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
    const message = `Votre ticket pour « ${t.event.title} » (${date}). Code : ${t.code}`;
    const result: any = await this.communication.sendCampaignMessage(channel, t.holderPhone, message);
    if (!result?.success) throw new BadRequestException(result?.error || "Échec de l'envoi du message");

    await this.billing.deductCredits(userId, channel, 1);
    await this.audit.log(userId, 'ticket.send', { ticketId: id, channel });
    return { success: true };
  }

  // ───────────────────────── Scans ─────────────────────────
  async scan(userId: string, dto: ScanDto) {
    const companyId = await this.scope.companyId(userId);
    const code = dto.code.trim().toUpperCase();
    const ticket = await this.tickets.findOne({ where: { code, companyId }, relations: ['event'] });

    let result: ScanResult;
    if (!ticket) result = 'invalid';
    else if (dto.eventId && ticket.eventId !== dto.eventId) result = 'wrong_event';
    else if (ticket.status === 'cancelled' || ticket.status === 'refunded' || ticket.status === 'reserved') result = 'cancelled';
    else if (ticket.status === 'used') result = 'already_used';
    else {
      // Validation atomique : deux scans simultanés ne peuvent pas valider le même ticket deux fois.
      const r = await this.tickets.update({ id: ticket.id, status: 'valid' }, { status: 'used', usedAt: new Date() });
      result = r.affected ? 'valid' : 'already_used';
    }

    const scan = await this.scans.save(
      this.scans.create({
        companyId,
        eventId: ticket?.eventId ?? dto.eventId ?? null,
        ticketId: ticket?.id ?? null,
        code,
        result,
        scannedById: userId,
      }),
    );
    const fresh = ticket ? await this.ticketOf(companyId, ticket.id) : null;
    return { result, scan, ticket: fresh };
  }

  async listScans(userId: string, f: { eventId?: string; result?: string; limit?: number }) {
    const companyId = await this.scope.companyId(userId);
    const qb = this.scans.createQueryBuilder('s').where('s.companyId = :companyId', { companyId });
    if (f.eventId) qb.andWhere('s.eventId = :eventId', { eventId: f.eventId });
    if (f.result) qb.andWhere('s.result = :result', { result: f.result });
    const items = await qb.orderBy('s.scannedAt', 'DESC').take(Math.min(f.limit ?? 50, 200)).getMany();

    const ticketIds = items.map((s) => s.ticketId).filter(Boolean) as string[];
    const tickets = ticketIds.length
      ? await this.tickets.createQueryBuilder('t').where('t.id IN (:...ids)', { ids: ticketIds }).getMany()
      : [];
    const byId = new Map(tickets.map((t) => [t.id, t]));
    return items.map((s) => ({ ...s, holderName: s.ticketId ? byId.get(s.ticketId)?.holderName ?? null : null }));
  }

  // ───────────────────────── Statistiques ─────────────────────────
  async stats(userId: string, eventId?: string) {
    const companyId = await this.scope.companyId(userId);
    const params = [companyId, eventId ?? null];
    const evFilter = `AND ($2::uuid IS NULL OR "eventId" = $2)`;

    const [totals] = await this.tickets.query(
      `SELECT COUNT(*) FILTER (WHERE status IN ('valid','used'))::int AS sold,
              COUNT(*) FILTER (WHERE status = 'used')::int AS used,
              COUNT(*) FILTER (WHERE status IN ('cancelled','refunded'))::int AS voided,
              COALESCE(SUM(price) FILTER (WHERE status IN ('valid','used')), 0)::bigint AS revenue
         FROM tickets WHERE "companyId" = $1 ${evFilter}`,
      params,
    );
    const daily = await this.tickets.query(
      `SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, COUNT(*)::int AS tickets,
              COALESCE(SUM(price), 0)::bigint AS revenue
         FROM tickets
        WHERE "companyId" = $1 ${evFilter} AND status IN ('valid','used')
          AND "createdAt" >= now() - interval '14 days'
        GROUP BY 1 ORDER BY 1`,
      params,
    );
    const scanRows = await this.scans.query(
      `SELECT result, COUNT(*)::int AS count FROM ticket_scans
        WHERE "companyId" = $1 ${evFilter} GROUP BY result`,
      params,
    );
    const events = (await this.listEvents(userId))
      .filter((e) => !eventId || e.id === eventId)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5)
      .map((e) => ({
        id: e.id, title: e.title, status: e.status, sold: e.sold, used: e.used,
        capacity: e.capacity, startsAt: e.startsAt,
      }));

    return {
      sold: totals.sold,
      used: totals.used,
      voided: totals.voided,
      revenue: Number(totals.revenue),
      attendance: totals.sold ? Math.round((totals.used / totals.sold) * 100) : 0,
      daily: daily.map((d: any) => ({ ...d, revenue: Number(d.revenue) })),
      scans: Object.fromEntries(scanRows.map((r: any) => [r.result, r.count])),
      topEvents: events,
    };
  }
}
