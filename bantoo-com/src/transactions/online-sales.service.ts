import {
  BadRequestException, Injectable, Logger, NotFoundException, ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { randomBytes } from 'crypto';
import { Payment } from './entities/payment.entity';
import { Merchant } from './entities/merchant.entity';
import { Commission } from './entities/commission.entity';
import { CheckoutDto } from './dto/transactions.dto';
import { Ticket } from '../ticketing/entities/ticket.entity';
import { TicketEvent } from '../ticketing/entities/ticket-event.entity';
import { RESERVE_MINUTES, heldCount } from '../ticketing/availability';
import { generateTicketCode } from '../ticketing/ticket-code';
import { Company } from '../company/entities/company.entity';
import { CompanyScope } from '../common/company-scope.service';
import { CommunicationService } from '../communication/communication.service';
import { BillingService } from '../billing/billing.service';
import { MailService } from '../mail/mail.service';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Référence alphanumérique (sans tiret) envoyée à CinetPay comme transaction_id. */
const onlineRef = () => `ONL${randomBytes(6).toString('hex').toUpperCase()}`;

/** Une vente est terminée quand l'évènement est fini (ou 12 h après son début s'il n'a pas de fin). */
const isOver = (e: TicketEvent) =>
  (e.endsAt ? new Date(e.endsAt).getTime() : new Date(e.startsAt).getTime() + 12 * 3600_000) < Date.now();

type CheckResult = { code: string; data?: { status?: string; amount?: string; operator_id?: string } } | null;

/**
 * Vente en ligne : le client choisit ses places sur une page publique et paie par Mobile Money (CinetPay).
 *  1. checkout   : places RÉSERVÉES (bloquées 20 min) + paiement « pending »
 *  2. finalize   : CinetPay confirme  → paiement « succeeded », tickets « valid », commission, envoi SMS/e-mail
 *                  CinetPay refuse    → paiement « failed », places libérées
 * La confirmation peut venir du webhook, de la page « commande » (sondage) ou d'une vérification manuelle,
 * sans jamais créer deux fois les mêmes effets (bascule atomique pending → succeeded).
 */
@Injectable()
export class OnlineSalesService {
  private readonly logger = new Logger(OnlineSalesService.name);

  constructor(
    @InjectRepository(Payment) private payments: Repository<Payment>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    @InjectRepository(TicketEvent) private events: Repository<TicketEvent>,
    @InjectRepository(Merchant) private merchants: Repository<Merchant>,
    @InjectRepository(Company) private companies: Repository<Company>,
    private dataSource: DataSource,
    private http: HttpService,
    private config: ConfigService,
    private communication: CommunicationService,
    private billing: BillingService,
    private mail: MailService,
    private scope: CompanyScope,
  ) {}

  // ───────────────────────── Page publique ─────────────────────────
  async publicEvent(id: string) {
    const event = await this.events.findOne({ where: { id } });
    if (!event || event.status !== 'published') {
      throw new NotFoundException('Évènement introuvable ou fermé à la vente');
    }
    const company = await this.companies.findOne({ where: { id: event.companyId } });
    const held = await heldCount(this.dataSource.manager, id);
    const remaining = event.capacity > 0 ? Math.max(event.capacity - held, 0) : null;
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      venue: event.venue,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      price: event.price,
      currency: event.currency,
      remaining,
      soldOut: remaining === 0,
      over: isOver(event),
      companyName: company?.name ?? null,
    };
  }

  // ───────────────────────── Achat ─────────────────────────
  async checkout(eventId: string, dto: CheckoutDto) {
    await this.sweepStale();

    const event = await this.events.findOne({ where: { id: eventId } });
    if (!event || event.status !== 'published') throw new NotFoundException('Évènement introuvable ou fermé à la vente');
    if (isOver(event)) throw new BadRequestException('Cet évènement est terminé');

    // Lien de parrainage : ignoré silencieusement s'il est invalide.
    const merchant = dto.ref
      ? await this.merchants.findOne({ where: { id: dto.ref, companyId: event.companyId, status: 'active' } })
      : null;

    const amount = event.price * dto.quantity;
    if (amount > 0) {
      if (amount < 100) throw new BadRequestException('Montant minimum : 100 FCFA');
      if (amount % 5 !== 0) throw new BadRequestException('Le montant doit être un multiple de 5 FCFA : contactez l\'organisateur');
      this.cinetpayConfig(); // échoue tôt (503) si le paiement n'est pas configuré
    }

    const payment = await this.dataSource.transaction(async (m) => {
      // Verrou sur l'évènement : deux acheteurs simultanés ne peuvent pas dépasser la capacité.
      const locked = await m
        .getRepository(TicketEvent)
        .createQueryBuilder('e')
        .setLock('pessimistic_write')
        .where('e.id = :id', { id: eventId })
        .getOne();
      if (!locked) throw new NotFoundException('Évènement introuvable');

      if (locked.capacity > 0) {
        const left = locked.capacity - (await heldCount(m, eventId));
        if (dto.quantity > left) {
          throw new BadRequestException(left <= 0 ? 'Évènement complet' : `Il ne reste que ${left} place(s)`);
        }
      }

      const paid = amount > 0;
      const p = await m.getRepository(Payment).save(
        m.getRepository(Payment).create({
          companyId: event.companyId, reference: onlineRef(), eventId,
          merchantId: merchant?.id ?? null, payerName: dto.buyerName, payerPhone: dto.buyerPhone,
          payerEmail: dto.buyerEmail ?? null, amount, quantity: dto.quantity, currency: event.currency,
          method: paid ? 'cinetpay' : 'other', status: paid ? 'pending' : 'succeeded', source: 'online',
          createdById: null,
        }),
      );

      const until = new Date(Date.now() + RESERVE_MINUTES * 60_000);
      const repo = m.getRepository(Ticket);
      for (let i = 0; i < dto.quantity; i++) {
        await repo.save(
          repo.create({
            companyId: event.companyId, eventId, code: generateTicketCode(),
            holderName: dto.buyerName, holderPhone: dto.buyerPhone, holderEmail: dto.buyerEmail ?? null,
            price: event.price, status: paid ? 'reserved' : 'valid', reservedUntil: paid ? until : null,
            merchantId: merchant?.id ?? null, paymentId: p.id,
          }),
        );
      }
      return p;
    });

    if (amount === 0) {
      await this.deliver(payment.id);
      return { orderId: payment.id, paymentUrl: null as string | null };
    }

    try {
      return { orderId: payment.id, paymentUrl: await this.initCinetpay(payment, event) };
    } catch (e) {
      await this.markFailed(payment.id); // libère les places aussitôt
      throw e;
    }
  }

  // ───────────────────────── Commande (page de retour) ─────────────────────────
  async order(id: string) {
    let payment = await this.payments.findOne({ where: { id, source: 'online' } });
    if (!payment) throw new NotFoundException('Commande introuvable');

    if (payment.status === 'pending') payment = (await this.finalize(payment)).payment;

    const event = payment.eventId ? await this.events.findOne({ where: { id: payment.eventId } }) : null;
    const tickets = await this.tickets.find({ where: { paymentId: payment.id }, order: { createdAt: 'ASC' } });
    const reserved = tickets.filter((t) => t.status === 'reserved' && t.reservedUntil);
    return {
      id: payment.id,
      reference: payment.reference,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
      quantity: payment.quantity,
      buyerName: payment.payerName,
      event: event ? { id: event.id, title: event.title, venue: event.venue, startsAt: event.startsAt } : null,
      // Les codes ne sont révélés qu'une fois le paiement confirmé.
      tickets: payment.status === 'succeeded'
        ? tickets.filter((t) => t.status !== 'cancelled').map((t) => ({ code: t.code, holderName: t.holderName, status: t.status }))
        : [],
      expiresAt: reserved.length ? reserved[0].reservedUntil : null,
    };
  }

  // ───────────────────────── Confirmation ─────────────────────────
  async handleWebhook(body: any) {
    const ref = body?.cpm_trans_id;
    if (typeof ref !== 'string' || !/^[A-Za-z0-9]{6,40}$/.test(ref)) return { status: 'ignored' };
    const payment = await this.payments.findOne({ where: { reference: ref, source: 'online' } });
    if (!payment) return { status: 'not_found' };
    return { status: (await this.finalize(payment)).payment.status };
  }

  /** Vérification manuelle depuis l'espace admin (webhook manqué, réseau coupé…). */
  async verifyPayment(userId: string, id: string) {
    const companyId = await this.scope.companyId(userId);
    const payment = await this.payments.findOne({ where: { id, companyId } });
    if (!payment) throw new NotFoundException('Paiement introuvable');
    if (payment.source !== 'online' || payment.status !== 'pending') {
      return { status: payment.status, checked: false };
    }
    const r = await this.finalize(payment);
    return { status: r.payment.status, checked: r.checked };
  }

  /**
   * Demande à CinetPay l'état RÉEL du paiement (le corps du webhook n'est jamais cru),
   * compare le montant, puis applique le résultat une seule fois.
   */
  private async finalize(payment: Payment): Promise<{ payment: Payment; checked: boolean }> {
    if (payment.status !== 'pending') return { payment, checked: true };

    const check = await this.checkCinetpay(payment.reference);
    if (!check) return { payment, checked: false };

    const status = check.data?.status;
    if (check.code === '00' && status === 'ACCEPTED') {
      if (Number(check.data?.amount) !== payment.amount) {
        this.logger.error(`Montant incohérent pour ${payment.reference}: ${check.data?.amount} ≠ ${payment.amount}`);
        return { payment, checked: true };
      }
      const won = await this.dataSource.transaction(async (m) => {
        const r = await m.getRepository(Payment).update(
          { id: payment.id, status: 'pending' },
          { status: 'succeeded', externalRef: check.data?.operator_id ?? null },
        );
        if (!r.affected) return false; // un autre appel a déjà confirmé
        // Les places expirées entre-temps sont « ressuscitées » : le client a payé, on honore sa commande.
        await m.getRepository(Ticket).update(
          { paymentId: payment.id, status: In(['reserved', 'cancelled']) },
          { status: 'valid', reservedUntil: null },
        );
        const merchant = payment.merchantId ? await m.getRepository(Merchant).findOne({ where: { id: payment.merchantId } }) : null;
        if (merchant && merchant.commissionRate > 0) {
          await m.getRepository(Commission).save(
            m.getRepository(Commission).create({
              companyId: payment.companyId, merchantId: merchant.id, paymentId: payment.id,
              rate: merchant.commissionRate, amount: Math.round((payment.amount * merchant.commissionRate) / 100), status: 'due',
            }),
          );
        }
        return true;
      });
      if (won) await this.deliver(payment.id);
    } else if (['REFUSED', 'CANCELED', 'CANCELLED', 'EXPIRED'].includes(status ?? '')) {
      await this.markFailed(payment.id);
    }
    return { payment: await this.payments.findOneByOrFail({ id: payment.id }), checked: true };
  }

  private async markFailed(paymentId: string) {
    const r = await this.payments.update({ id: paymentId, status: 'pending' }, { status: 'failed' });
    if (r.affected) {
      await this.tickets.update({ paymentId, status: 'reserved' }, { status: 'cancelled', reservedUntil: null });
    }
  }

  /** Règle les paiements « pending » abandonnés depuis plus de 25 min (au plus 10 par appel). */
  private async sweepStale() {
    try {
      const stale = await this.payments
        .createQueryBuilder('p')
        .where("p.status = 'pending' AND p.source = 'online' AND p.createdAt < :t", { t: new Date(Date.now() - 25 * 60_000) })
        .limit(10)
        .getMany();
      for (const p of stale) {
        const r = await this.finalize(p);
        // Échec uniquement si CinetPay a bien répondu « pas payé » (jamais sur une simple panne réseau).
        if (r.checked && r.payment.status === 'pending') await this.markFailed(p.id);
      }
    } catch (e: any) {
      this.logger.warn(`Nettoyage des paiements en attente : ${e?.message}`);
    }
  }

  // ───────────────────────── Livraison des tickets ─────────────────────────
  /** SMS + e-mail, au mieux : une panne d'envoi ne doit jamais annuler une vente. */
  private async deliver(paymentId: string) {
    try {
      const p = await this.payments.findOne({ where: { id: paymentId } });
      const event = p?.eventId ? await this.events.findOne({ where: { id: p.eventId } }) : null;
      if (!p || !event) return;
      const tickets = await this.tickets.find({ where: { paymentId, status: 'valid' }, order: { createdAt: 'ASC' } });
      if (!tickets.length) return;

      const link = `${this.config.get('FRONTEND_URL') ?? ''}/order/${p.id}`;
      const codes = tickets.map((t) => t.code);

      if (p.payerPhone && event.createdById && (await this.billing.checkCreditsOnly(event.createdById, 'sms'))) {
        const msg = `${event.title} : ${codes.length} ticket(s). Code(s) : ${codes.join(', ')}. Détails : ${link}`;
        const r: any = await this.communication.sendCampaignMessage('sms', p.payerPhone, msg);
        if (r?.success) await this.billing.deductCredits(event.createdById, 'sms', 1);
      }

      if (p.payerEmail) {
        const date = new Date(event.startsAt).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' });
        const html = `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
            <h2>${esc(event.title)}</h2>
            <p>Bonjour ${esc(p.payerName ?? '')}, voici vos ${codes.length} ticket(s).</p>
            <p>${esc(date)}${event.venue ? ' — ' + esc(event.venue) : ''}</p>
            ${codes.map((c) => `<p style="font-size:20px;font-weight:bold;letter-spacing:2px;border:2px dashed #2563eb;padding:12px;text-align:center">${esc(c)}</p>`).join('')}
            <p><a href="${esc(link)}">Afficher mes tickets (QR code)</a></p>
          </div>`;
        await this.mail.sendEmail(p.payerEmail, `Vos tickets — ${event.title}`, html);
      }
    } catch (e: any) {
      this.logger.warn(`Livraison des tickets (${paymentId}) : ${e?.message}`);
    }
  }

  // ───────────────────────── CinetPay ─────────────────────────
  private cinetpayConfig() {
    const apikey = this.config.get<string>('CINETPAY_API_KEY');
    const site_id = this.config.get<string>('CINETPAY_SITE_ID');
    const front = this.config.get<string>('FRONTEND_URL');
    const api = this.config.get<string>('API_URL');
    if (!apikey || !site_id || !front || !api) {
      throw new ServiceUnavailableException('Paiement en ligne indisponible : configuration serveur incomplète');
    }
    return { apikey, site_id, front, api };
  }

  private async initCinetpay(payment: Payment, event: TicketEvent): Promise<string> {
    const { apikey, site_id, front, api } = this.cinetpayConfig();
    // CinetPay refuse certains caractères spéciaux dans la description.
    const description = `Tickets ${event.title}`.replace(/[#/$_&<>"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    try {
      const res = await firstValueFrom(
        this.http.post('https://api-checkout.cinetpay.com/v2/payment', {
          apikey, site_id,
          transaction_id: payment.reference,
          amount: payment.amount,
          currency: 'XOF',
          description,
          return_url: `${front}/order/${payment.id}`,
          notify_url: `${api}/public/webhook/cinetpay`,
          customer_id: payment.id,
          customer_name: payment.payerName ?? 'Client',
          channels: 'MOBILE_MONEY',
          lang: 'fr',
        }),
      );
      if (res.data?.code !== '201') throw new BadRequestException(`Paiement refusé : ${res.data?.message ?? 'erreur CinetPay'}`);
      return res.data.data.payment_url as string;
    } catch (e: any) {
      if (e instanceof BadRequestException) throw e;
      this.logger.error(`CinetPay injoignable : ${e?.code ?? e?.message}`);
      throw new ServiceUnavailableException('Service de paiement injoignable, réessayez dans un instant');
    }
  }

  private async checkCinetpay(reference: string): Promise<CheckResult> {
    try {
      const { apikey, site_id } = this.cinetpayConfig();
      const res = await firstValueFrom(
        this.http.post('https://api-checkout.cinetpay.com/v2/payment/check', { apikey, site_id, transaction_id: reference }),
      );
      return res.data as CheckResult;
    } catch (e: any) {
      this.logger.warn(`Vérification CinetPay impossible : ${e?.code ?? e?.message}`);
      return null;
    }
  }
}
