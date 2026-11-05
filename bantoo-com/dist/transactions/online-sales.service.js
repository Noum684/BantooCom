"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var OnlineSalesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlineSalesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
const crypto_1 = require("crypto");
const payment_entity_1 = require("./entities/payment.entity");
const merchant_entity_1 = require("./entities/merchant.entity");
const commission_entity_1 = require("./entities/commission.entity");
const ticket_entity_1 = require("../ticketing/entities/ticket.entity");
const ticket_event_entity_1 = require("../ticketing/entities/ticket-event.entity");
const availability_1 = require("../ticketing/availability");
const ticket_code_1 = require("../ticketing/ticket-code");
const company_entity_1 = require("../company/entities/company.entity");
const company_scope_service_1 = require("../common/company-scope.service");
const communication_service_1 = require("../communication/communication.service");
const billing_service_1 = require("../billing/billing.service");
const mail_service_1 = require("../mail/mail.service");
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const onlineRef = () => `ONL${(0, crypto_1.randomBytes)(6).toString('hex').toUpperCase()}`;
const isOver = (e) => (e.endsAt ? new Date(e.endsAt).getTime() : new Date(e.startsAt).getTime() + 12 * 3600_000) < Date.now();
let OnlineSalesService = OnlineSalesService_1 = class OnlineSalesService {
    constructor(payments, tickets, events, merchants, companies, dataSource, http, config, communication, billing, mail, scope) {
        this.payments = payments;
        this.tickets = tickets;
        this.events = events;
        this.merchants = merchants;
        this.companies = companies;
        this.dataSource = dataSource;
        this.http = http;
        this.config = config;
        this.communication = communication;
        this.billing = billing;
        this.mail = mail;
        this.scope = scope;
        this.logger = new common_1.Logger(OnlineSalesService_1.name);
    }
    async publicEvent(id) {
        const event = await this.events.findOne({ where: { id } });
        if (!event || event.status !== 'published') {
            throw new common_1.NotFoundException('Évènement introuvable ou fermé à la vente');
        }
        const company = await this.companies.findOne({ where: { id: event.companyId } });
        const held = await (0, availability_1.heldCount)(this.dataSource.manager, id);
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
    async checkout(eventId, dto) {
        await this.sweepStale();
        const event = await this.events.findOne({ where: { id: eventId } });
        if (!event || event.status !== 'published')
            throw new common_1.NotFoundException('Évènement introuvable ou fermé à la vente');
        if (isOver(event))
            throw new common_1.BadRequestException('Cet évènement est terminé');
        const merchant = dto.ref
            ? await this.merchants.findOne({ where: { id: dto.ref, companyId: event.companyId, status: 'active' } })
            : null;
        const amount = event.price * dto.quantity;
        if (amount > 0) {
            if (amount < 100)
                throw new common_1.BadRequestException('Montant minimum : 100 FCFA');
            if (amount % 5 !== 0)
                throw new common_1.BadRequestException('Le montant doit être un multiple de 5 FCFA : contactez l\'organisateur');
            this.cinetpayConfig();
        }
        const payment = await this.dataSource.transaction(async (m) => {
            const locked = await m
                .getRepository(ticket_event_entity_1.TicketEvent)
                .createQueryBuilder('e')
                .setLock('pessimistic_write')
                .where('e.id = :id', { id: eventId })
                .getOne();
            if (!locked)
                throw new common_1.NotFoundException('Évènement introuvable');
            if (locked.capacity > 0) {
                const left = locked.capacity - (await (0, availability_1.heldCount)(m, eventId));
                if (dto.quantity > left) {
                    throw new common_1.BadRequestException(left <= 0 ? 'Évènement complet' : `Il ne reste que ${left} place(s)`);
                }
            }
            const paid = amount > 0;
            const p = await m.getRepository(payment_entity_1.Payment).save(m.getRepository(payment_entity_1.Payment).create({
                companyId: event.companyId, reference: onlineRef(), eventId,
                merchantId: merchant?.id ?? null, payerName: dto.buyerName, payerPhone: dto.buyerPhone,
                payerEmail: dto.buyerEmail ?? null, amount, quantity: dto.quantity, currency: event.currency,
                method: paid ? 'cinetpay' : 'other', status: paid ? 'pending' : 'succeeded', source: 'online',
                createdById: null,
            }));
            const until = new Date(Date.now() + availability_1.RESERVE_MINUTES * 60_000);
            const repo = m.getRepository(ticket_entity_1.Ticket);
            for (let i = 0; i < dto.quantity; i++) {
                await repo.save(repo.create({
                    companyId: event.companyId, eventId, code: (0, ticket_code_1.generateTicketCode)(),
                    holderName: dto.buyerName, holderPhone: dto.buyerPhone, holderEmail: dto.buyerEmail ?? null,
                    price: event.price, status: paid ? 'reserved' : 'valid', reservedUntil: paid ? until : null,
                    merchantId: merchant?.id ?? null, paymentId: p.id,
                }));
            }
            return p;
        });
        if (amount === 0) {
            await this.deliver(payment.id);
            return { orderId: payment.id, paymentUrl: null };
        }
        try {
            return { orderId: payment.id, paymentUrl: await this.initCinetpay(payment, event) };
        }
        catch (e) {
            await this.markFailed(payment.id);
            throw e;
        }
    }
    async order(id) {
        let payment = await this.payments.findOne({ where: { id, source: 'online' } });
        if (!payment)
            throw new common_1.NotFoundException('Commande introuvable');
        if (payment.status === 'pending')
            payment = (await this.finalize(payment)).payment;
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
            tickets: payment.status === 'succeeded'
                ? tickets.filter((t) => t.status !== 'cancelled').map((t) => ({ code: t.code, holderName: t.holderName, status: t.status }))
                : [],
            expiresAt: reserved.length ? reserved[0].reservedUntil : null,
        };
    }
    async handleWebhook(body) {
        const ref = body?.cpm_trans_id;
        if (typeof ref !== 'string' || !/^[A-Za-z0-9]{6,40}$/.test(ref))
            return { status: 'ignored' };
        const payment = await this.payments.findOne({ where: { reference: ref, source: 'online' } });
        if (!payment)
            return { status: 'not_found' };
        return { status: (await this.finalize(payment)).payment.status };
    }
    async verifyPayment(userId, id) {
        const companyId = await this.scope.companyId(userId);
        const payment = await this.payments.findOne({ where: { id, companyId } });
        if (!payment)
            throw new common_1.NotFoundException('Paiement introuvable');
        if (payment.source !== 'online' || payment.status !== 'pending') {
            return { status: payment.status, checked: false };
        }
        const r = await this.finalize(payment);
        return { status: r.payment.status, checked: r.checked };
    }
    async finalize(payment) {
        if (payment.status !== 'pending')
            return { payment, checked: true };
        const check = await this.checkCinetpay(payment.reference);
        if (!check)
            return { payment, checked: false };
        const status = check.data?.status;
        if (check.code === '00' && status === 'ACCEPTED') {
            if (Number(check.data?.amount) !== payment.amount) {
                this.logger.error(`Montant incohérent pour ${payment.reference}: ${check.data?.amount} ≠ ${payment.amount}`);
                return { payment, checked: true };
            }
            const won = await this.dataSource.transaction(async (m) => {
                const r = await m.getRepository(payment_entity_1.Payment).update({ id: payment.id, status: 'pending' }, { status: 'succeeded', externalRef: check.data?.operator_id ?? null });
                if (!r.affected)
                    return false;
                await m.getRepository(ticket_entity_1.Ticket).update({ paymentId: payment.id, status: (0, typeorm_2.In)(['reserved', 'cancelled']) }, { status: 'valid', reservedUntil: null });
                const merchant = payment.merchantId ? await m.getRepository(merchant_entity_1.Merchant).findOne({ where: { id: payment.merchantId } }) : null;
                if (merchant && merchant.commissionRate > 0) {
                    await m.getRepository(commission_entity_1.Commission).save(m.getRepository(commission_entity_1.Commission).create({
                        companyId: payment.companyId, merchantId: merchant.id, paymentId: payment.id,
                        rate: merchant.commissionRate, amount: Math.round((payment.amount * merchant.commissionRate) / 100), status: 'due',
                    }));
                }
                return true;
            });
            if (won)
                await this.deliver(payment.id);
        }
        else if (['REFUSED', 'CANCELED', 'CANCELLED', 'EXPIRED'].includes(status ?? '')) {
            await this.markFailed(payment.id);
        }
        return { payment: await this.payments.findOneByOrFail({ id: payment.id }), checked: true };
    }
    async markFailed(paymentId) {
        const r = await this.payments.update({ id: paymentId, status: 'pending' }, { status: 'failed' });
        if (r.affected) {
            await this.tickets.update({ paymentId, status: 'reserved' }, { status: 'cancelled', reservedUntil: null });
        }
    }
    async sweepStale() {
        try {
            const stale = await this.payments
                .createQueryBuilder('p')
                .where("p.status = 'pending' AND p.source = 'online' AND p.createdAt < :t", { t: new Date(Date.now() - 25 * 60_000) })
                .limit(10)
                .getMany();
            for (const p of stale) {
                const r = await this.finalize(p);
                if (r.checked && r.payment.status === 'pending')
                    await this.markFailed(p.id);
            }
        }
        catch (e) {
            this.logger.warn(`Nettoyage des paiements en attente : ${e?.message}`);
        }
    }
    async deliver(paymentId) {
        try {
            const p = await this.payments.findOne({ where: { id: paymentId } });
            const event = p?.eventId ? await this.events.findOne({ where: { id: p.eventId } }) : null;
            if (!p || !event)
                return;
            const tickets = await this.tickets.find({ where: { paymentId, status: 'valid' }, order: { createdAt: 'ASC' } });
            if (!tickets.length)
                return;
            const link = `${this.config.get('FRONTEND_URL') ?? ''}/order/${p.id}`;
            const codes = tickets.map((t) => t.code);
            if (p.payerPhone && event.createdById && (await this.billing.checkCreditsOnly(event.createdById, 'sms'))) {
                const msg = `${event.title} : ${codes.length} ticket(s). Code(s) : ${codes.join(', ')}. Détails : ${link}`;
                const r = await this.communication.sendCampaignMessage('sms', p.payerPhone, msg);
                if (r?.success)
                    await this.billing.deductCredits(event.createdById, 'sms', 1);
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
        }
        catch (e) {
            this.logger.warn(`Livraison des tickets (${paymentId}) : ${e?.message}`);
        }
    }
    cinetpayConfig() {
        const apikey = this.config.get('CINETPAY_API_KEY');
        const site_id = this.config.get('CINETPAY_SITE_ID');
        const front = this.config.get('FRONTEND_URL');
        const api = this.config.get('API_URL');
        if (!apikey || !site_id || !front || !api) {
            throw new common_1.ServiceUnavailableException('Paiement en ligne indisponible : configuration serveur incomplète');
        }
        return { apikey, site_id, front, api };
    }
    async initCinetpay(payment, event) {
        const { apikey, site_id, front, api } = this.cinetpayConfig();
        const description = `Tickets ${event.title}`.replace(/[#/$_&<>"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
        try {
            const res = await (0, rxjs_1.firstValueFrom)(this.http.post('https://api-checkout.cinetpay.com/v2/payment', {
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
            }));
            if (res.data?.code !== '201')
                throw new common_1.BadRequestException(`Paiement refusé : ${res.data?.message ?? 'erreur CinetPay'}`);
            return res.data.data.payment_url;
        }
        catch (e) {
            if (e instanceof common_1.BadRequestException)
                throw e;
            this.logger.error(`CinetPay injoignable : ${e?.code ?? e?.message}`);
            throw new common_1.ServiceUnavailableException('Service de paiement injoignable, réessayez dans un instant');
        }
    }
    async checkCinetpay(reference) {
        try {
            const { apikey, site_id } = this.cinetpayConfig();
            const res = await (0, rxjs_1.firstValueFrom)(this.http.post('https://api-checkout.cinetpay.com/v2/payment/check', { apikey, site_id, transaction_id: reference }));
            return res.data;
        }
        catch (e) {
            this.logger.warn(`Vérification CinetPay impossible : ${e?.code ?? e?.message}`);
            return null;
        }
    }
};
exports.OnlineSalesService = OnlineSalesService;
exports.OnlineSalesService = OnlineSalesService = OnlineSalesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(1, (0, typeorm_1.InjectRepository)(ticket_entity_1.Ticket)),
    __param(2, (0, typeorm_1.InjectRepository)(ticket_event_entity_1.TicketEvent)),
    __param(3, (0, typeorm_1.InjectRepository)(merchant_entity_1.Merchant)),
    __param(4, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        axios_1.HttpService,
        config_1.ConfigService,
        communication_service_1.CommunicationService,
        billing_service_1.BillingService,
        mail_service_1.MailService,
        company_scope_service_1.CompanyScope])
], OnlineSalesService);
//# sourceMappingURL=online-sales.service.js.map