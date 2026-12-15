import { Injectable, NotFoundException, BadRequestException, ServiceUnavailableException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, MoreThan } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Subscription, PlanType, PaymentMethod } from './entities/subscription.entity';
import { CreditPack } from './entities/credit-pack.entity';
import { User } from '../auth/user/entities/user.entity';
import { AuditService } from '../audit/audit.service';

// ── Définition des plans ─────────────────────────────────────
export const PLANS = {
  free:       { name: 'Gratuit',    sms: 500,    whatsapp: 200,   price: 0 },
  starter:    { name: 'Starter',    sms: 5000,   whatsapp: 2000,  price: 5000 },
  business:   { name: 'Business',   sms: 20000,  whatsapp: 8000,  price: 15000 },
  enterprise: { name: 'Enterprise', sms: 999999, whatsapp: 999999, price: 0 },
};

// ── Packs crédits ──────────────────────────────────────────
export const SMS_PACKS = [
  { id: 'sms_1000',  credits: 1000,  price: 2000  },
  { id: 'sms_5000',  credits: 5000,  price: 8000  },
  { id: 'sms_10000', credits: 10000, price: 14000 },
];

export const WA_PACKS = [
  { id: 'wa_500',  credits: 500,  price: 2500  },
  { id: 'wa_2000', credits: 2000, price: 9000  },
  { id: 'wa_5000', credits: 5000, price: 20000 },
];

export type Channel = 'sms' | 'whatsapp';
const FIELD: Record<Channel, 'smsCredits' | 'whatsappCredits'> = { sms: 'smsCredits', whatsapp: 'whatsappCredits' };

type CheckResult = { code: string; data?: { status?: string; amount?: string; payment_method?: string } } | null;

/**
 * CinetPay exige un transaction_id alphanumérique : les UUID (avec tirets) sont refusés.
 * On envoie donc l'UUID sans tirets et on le reconstitue à la réception du webhook.
 */
export const toCinetpayId = (uuid: string) => uuid.replace(/-/g, '');
export const fromCinetpayId = (s: unknown): string | null => {
  if (typeof s !== 'string' || !/^[0-9a-fA-F]{32}$/.test(s)) return null;
  const h = s.toLowerCase();
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

const METHOD_MAP: Record<string, PaymentMethod> = {
  OM: 'orange_money', ORANGE: 'orange_money', OMCI: 'orange_money', OMML: 'orange_money',
  MOOV: 'moov_money', FLOOZ: 'moov_money',
  WAVECI: 'wave', WAVE: 'wave',
  VISA: 'card', MASTERCARD: 'card', CARD: 'card', CREDIT_CARD: 'card',
};

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    @InjectRepository(Subscription) private subRepo: Repository<Subscription>,
    @InjectRepository(CreditPack)   private packRepo: Repository<CreditPack>,
    @InjectRepository(User)         private userRepo: Repository<User>,
    private dataSource: DataSource,
    private httpService: HttpService,
    private config: ConfigService,
    private auditService: AuditService,
  ) {}

  // ── Infos billing de l'utilisateur ──────────────────────
  async getBillingInfo(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const [history, packs] = await Promise.all([
      this.subRepo.find({ where: { userId }, order: { createdAt: 'DESC' }, take: 20 }),
      this.packRepo.find({ where: { userId }, order: { createdAt: 'DESC' }, take: 20 }),
    ]);

    return {
      plan: user.plan,
      planName: PLANS[user.plan]?.name || 'Gratuit',
      smsCredits: user.smsCredits,
      whatsappCredits: user.whatsappCredits,
      planExpiresAt: user.planExpiresAt,
      autoRenew: user.autoRenew,
      plans: PLANS,
      smsPacks: SMS_PACKS,
      waPacks: WA_PACKS,
      history,
      packs, // achats de crédits (avant : jamais renvoyés, donc invisibles pour le client)
    };
  }

  // ── Initier un paiement d'abonnement via CinetPay ───────
  async initiateSubscription(userId: string, plan: PlanType) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const planData = PLANS[plan];
    if (!planData) throw new BadRequestException('Plan invalide');
    if (planData.price === 0) throw new BadRequestException('Ce plan est gratuit');

    const saved = await this.subRepo.save(
      this.subRepo.create({ userId, plan, amount: planData.price, currency: 'XOF', status: 'pending' }),
    );
    const cpId = toCinetpayId(saved.id);

    try {
      const payment = await this.createCinetpayPayment({
        transactionId: cpId,
        amount: planData.price,
        description: `Abonnement Bantoo ${planData.name}`,
        userId, userEmail: user.email, userName: user.name,
      });
      await this.subRepo.update(saved.id, { cinetpayPaymentToken: payment.paymentToken, cinetpayTransactionId: cpId });
      return { transactionId: saved.id, paymentUrl: payment.paymentUrl, paymentToken: payment.paymentToken };
    } catch (e) {
      // Sans ça, chaque échec CinetPay laissait une ligne « pending » qui faussait les statistiques.
      await this.subRepo.update(saved.id, { status: 'failed' });
      throw e;
    }
  }

  // ── Initier un paiement de pack crédits ─────────────────
  async initiateCreditPack(userId: string, packId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const pack = [...SMS_PACKS, ...WA_PACKS].find((p) => p.id === packId);
    if (!pack) throw new BadRequestException('Pack invalide');

    const type: Channel = packId.startsWith('sms') ? 'sms' : 'whatsapp';
    const saved = await this.packRepo.save(
      this.packRepo.create({ userId, type, credits: pack.credits, amount: pack.price, status: 'pending' }),
    );
    const cpId = toCinetpayId(saved.id);

    try {
      const payment = await this.createCinetpayPayment({
        transactionId: cpId,
        amount: pack.price,
        description: `Pack ${type.toUpperCase()} Bantoo - ${pack.credits} credits`,
        userId, userEmail: user.email, userName: user.name,
      });
      await this.packRepo.update(saved.id, { cinetpayPaymentToken: payment.paymentToken, cinetpayTransactionId: cpId });
      return { transactionId: saved.id, paymentUrl: payment.paymentUrl, paymentToken: payment.paymentToken };
    } catch (e) {
      await this.packRepo.update(saved.id, { status: 'failed' });
      throw e;
    }
  }

  // ── Webhook CinetPay ─────────────────────────────────────
  /**
   * Le corps du webhook n'est JAMAIS cru : on lit seulement l'identifiant de transaction,
   * puis on demande l'état réel du paiement à CinetPay.
   * (Avant : la vérification envoyait le « payment_token » à la place du transaction_id,
   *  donc elle échouait systématiquement et aucun crédit n'était ajouté.)
   */
  async handleWebhook(body: any) {
    const id = fromCinetpayId(body?.cpm_trans_id);
    if (!id) return { status: 'ignored' };
    return this.finalizeById(id);
  }

  /** Revérifie les paiements en attente de l'utilisateur (webhook manqué, retour de la page de paiement…). */
  async verifyPending(userId: string) {
    const since = new Date(Date.now() - 48 * 3600_000);
    const [subs, packs] = await Promise.all([
      this.subRepo.find({ where: { userId, status: 'pending', createdAt: MoreThan(since) } }),
      this.packRepo.find({ where: { userId, status: 'pending', createdAt: MoreThan(since) } }),
    ]);
    let confirmed = 0;
    for (const t of [...subs, ...packs]) {
      const r = await this.finalizeById(t.id);
      if (r.status === 'paid') confirmed++;
    }
    return { checked: subs.length + packs.length, confirmed };
  }

  /** Utilisé aussi par l'espace admin pour débloquer un paiement dont le webhook n'est jamais arrivé. */
  async finalizeById(id: string): Promise<{ status: string }> {
    const sub = await this.subRepo.findOne({ where: { id } });
    if (sub) return this.finalizeSubscription(sub);
    const pack = await this.packRepo.findOne({ where: { id } });
    if (pack) return this.finalizeCreditPack(pack);
    this.logger.warn(`Transaction introuvable: ${id}`);
    return { status: 'not_found' };
  }

  private async finalizeSubscription(sub: Subscription): Promise<{ status: string }> {
    if (sub.status !== 'pending') return { status: sub.status === 'paid' ? 'already_paid' : sub.status };

    const check = await this.checkCinetpay(toCinetpayId(sub.id));
    const verdict = this.judge(check, sub.amount, sub.id);
    if (verdict === 'failed') { await this.markFailed(this.subRepo, sub.id); return { status: 'failed' }; }
    if (verdict !== 'paid') return { status: 'pending' };

    const plan = PLANS[sub.plan];
    const won = await this.dataSource.transaction(async (m) => {
      const r = await m.getRepository(Subscription).update(
        { id: sub.id, status: 'pending' },
        { status: 'paid', paidAt: new Date(), paymentMethod: this.methodOf(check) },
      );
      if (!r.affected) return false; // un autre appel (webhook + retour client) a déjà confirmé

      const users = m.getRepository(User);
      const user = await users.findOne({ where: { id: sub.userId } });
      if (!user) return false;
      // Renouvellement : la durée s'ajoute à l'abonnement en cours au lieu de le raccourcir.
      const base = user.planExpiresAt && new Date(user.planExpiresAt) > new Date() && user.plan === sub.plan
        ? new Date(user.planExpiresAt) : new Date();
      const expiresAt = new Date(base);
      expiresAt.setMonth(expiresAt.getMonth() + 1);

      // Les crédits du plan S'AJOUTENT au solde : avant, ils l'écrasaient et faisaient perdre les packs déjà achetés.
      await users.update(sub.userId, { plan: sub.plan, planExpiresAt: expiresAt });
      await users.increment({ id: sub.userId }, 'smsCredits', plan.sms);
      await users.increment({ id: sub.userId }, 'whatsappCredits', plan.whatsapp);
      await m.getRepository(Subscription).update(sub.id, { expiresAt });
      return true;
    });
    if (!won) return { status: 'already_paid' };

    await this.auditService.log(sub.userId, 'billing.subscription.paid', { plan: sub.plan, amount: sub.amount });
    this.logger.log(`Abonnement ${sub.plan} activé pour user ${sub.userId}`);
    return { status: 'paid' };
  }

  private async finalizeCreditPack(pack: CreditPack): Promise<{ status: string }> {
    if (pack.status !== 'pending') return { status: pack.status === 'paid' ? 'already_paid' : pack.status };

    const check = await this.checkCinetpay(toCinetpayId(pack.id));
    const verdict = this.judge(check, pack.amount, pack.id);
    if (verdict === 'failed') { await this.markFailed(this.packRepo, pack.id); return { status: 'failed' }; }
    if (verdict !== 'paid') return { status: 'pending' };

    const won = await this.dataSource.transaction(async (m) => {
      const r = await m.getRepository(CreditPack).update({ id: pack.id, status: 'pending' }, { status: 'paid', paidAt: new Date() });
      if (!r.affected) return false;
      // Incrément atomique en SQL : plus de « lire puis écrire » qui perdait des crédits en cas d'achats simultanés.
      await m.getRepository(User).increment({ id: pack.userId }, FIELD[pack.type], pack.credits);
      return true;
    });
    if (!won) return { status: 'already_paid' };

    await this.auditService.log(pack.userId, 'billing.pack.paid', { type: pack.type, credits: pack.credits, amount: pack.amount });
    this.logger.log(`Pack ${pack.type} +${pack.credits} crédits pour user ${pack.userId}`);
    return { status: 'paid' };
  }

  /** paid = ACCEPTED et montant exact · failed = refusé/annulé · pending = on ne sait pas encore. */
  private judge(check: CheckResult, expectedAmount: number, id: string): 'paid' | 'failed' | 'pending' {
    if (!check) return 'pending';
    const status = check.data?.status;
    if (check.code === '00' && status === 'ACCEPTED') {
      if (Number(check.data?.amount) !== expectedAmount) {
        this.logger.error(`Montant incohérent pour ${id}: ${check.data?.amount} ≠ ${expectedAmount}`);
        return 'pending'; // jamais de crédit si le montant ne correspond pas
      }
      return 'paid';
    }
    if (['REFUSED', 'CANCELED', 'CANCELLED', 'EXPIRED'].includes(status ?? '')) return 'failed';
    return 'pending';
  }

  private methodOf(check: CheckResult): PaymentMethod | undefined {
    const raw = (check?.data?.payment_method ?? '').toUpperCase();
    return METHOD_MAP[raw] ?? (Object.entries(METHOD_MAP).find(([k]) => raw.startsWith(k))?.[1]);
  }

  private async markFailed(repo: Repository<any>, id: string) {
    await repo.update({ id, status: 'pending' }, { status: 'failed' });
  }

  // ── Crédits ──────────────────────────────────────────────
  /**
   * Retire `count` crédits de façon ATOMIQUE : une seule requête SQL qui échoue si le solde est insuffisant.
   * Plusieurs envois simultanés ne peuvent donc jamais dépasser le solde.
   */
  async checkAndDeductCredits(userId: string, channel: Channel, count = 1): Promise<boolean> {
    if (!Number.isInteger(count) || count <= 0) return false;
    const col = FIELD[channel];
    const r = await this.userRepo
      .createQueryBuilder()
      .update(User)
      .set({ [col]: () => `"${col}" - ${count}` } as any)
      .where('id = :userId AND "' + col + '" >= :count', { userId, count })
      .execute();
    return (r.affected ?? 0) > 0;
  }

  /** Rend `count` crédits (envoi échoué, campagne partiellement envoyée…). */
  async refundCredits(userId: string, channel: Channel, count = 1): Promise<void> {
    if (!Number.isInteger(count) || count <= 0) return;
    await this.userRepo.increment({ id: userId }, FIELD[channel], count);
  }

  /** Solde suffisant, sans rien retirer. */
  async checkCreditsOnly(userId: string, channel: Channel): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return false;
    return user[FIELD[channel]] > 0;
  }

  /** Conservé pour compatibilité : retire des crédits sans jamais passer sous zéro. */
  async deductCredits(userId: string, channel: Channel, count = 1): Promise<void> {
    if (!Number.isInteger(count) || count <= 0) return;
    const col = FIELD[channel];
    await this.userRepo
      .createQueryBuilder()
      .update(User)
      .set({ [col]: () => `GREATEST("${col}" - ${count}, 0)` } as any)
      .where('id = :userId', { userId })
      .execute();
  }

  // ── CinetPay API ─────────────────────────────────────────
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

  private async createCinetpayPayment(params: {
    transactionId: string; amount: number; description: string;
    userId: string; userEmail: string; userName: string;
  }) {
    const { apikey, site_id, front, api } = this.cinetpayConfig();
    // CinetPay refuse certains caractères spéciaux dans la description.
    const description = params.description.replace(/[#/$_&<>"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);

    let res: any;
    try {
      res = await firstValueFrom(
        this.httpService.post('https://api-checkout.cinetpay.com/v2/payment', {
          apikey, site_id,
          transaction_id: params.transactionId,
          amount: params.amount,
          currency: 'XOF',
          description,
          return_url: `${front}/billing?success=true`,
          notify_url: `${api}/billing/webhook/cinetpay`,
          customer_id: params.userId,
          customer_email: params.userEmail,
          customer_name: params.userName,
          channels: 'ALL', // Orange Money + Wave + Moov + CB
          lang: 'fr',
        }, { timeout: 15_000 }),
      );
    } catch (e: any) {
      this.logger.error(`CinetPay injoignable : ${e?.code ?? e?.message}`);
      throw new ServiceUnavailableException('Service de paiement injoignable, réessayez dans un instant');
    }

    if (res.data?.code !== '201') {
      throw new BadRequestException(`Paiement refusé : ${res.data?.message ?? 'erreur CinetPay'}`);
    }
    return { paymentUrl: res.data.data.payment_url as string, paymentToken: res.data.data.payment_token as string };
  }

  private async checkCinetpay(transactionId: string): Promise<CheckResult> {
    try {
      const { apikey, site_id } = this.cinetpayConfig();
      const res = await firstValueFrom(
        this.httpService.post('https://api-checkout.cinetpay.com/v2/payment/check',
          { apikey, site_id, transaction_id: transactionId }, { timeout: 15_000 }),
      );
      return res.data as CheckResult;
    } catch (e: any) {
      this.logger.warn(`Vérification CinetPay impossible : ${e?.code ?? e?.message}`);
      return null;
    }
  }
}
