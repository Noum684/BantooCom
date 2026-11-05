import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Subscription, PlanType } from './entities/subscription.entity';
import { CreditPack } from './entities/credit-pack.entity';
import { User } from '../auth/user/entities/user.entity';
import * as crypto from 'crypto';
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

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    @InjectRepository(Subscription) private subRepo: Repository<Subscription>,
    @InjectRepository(CreditPack)   private packRepo: Repository<CreditPack>,
    @InjectRepository(User)         private userRepo: Repository<User>,
    private httpService: HttpService,
    private config: ConfigService,
    private auditService: AuditService,
  ) {}

  // ── Infos billing de l'utilisateur ──────────────────────
  async getBillingInfo(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const history = await this.subRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 20,
    });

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
    };
  }

  // ── Initier un paiement d'abonnement via CinetPay ───────
  async initiateSubscription(userId: string, plan: PlanType) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const planData = PLANS[plan];
    if (!planData) throw new BadRequestException('Plan invalide');
    if (planData.price === 0) throw new BadRequestException('Ce plan est gratuit');

    // Créer la transaction en base
    const sub = this.subRepo.create({
      userId,
      plan,
      amount: planData.price,
      currency: 'XOF',
      status: 'pending',
    });
    const saved = await this.subRepo.save(sub);

    // Appel CinetPay
    const paymentData = await this.createCinetpayPayment({
      transactionId: saved.id,
      amount: planData.price,
      description: `Abonnement Bantoo ${planData.name}`,
      userId,
      userEmail: user.email,
      userName: user.name,
      returnUrl: `${this.config.get('FRONTEND_URL')}/billing?success=true`,
      notifyUrl: `${this.config.get('API_URL')}/billing/webhook/cinetpay`,
    });

    // Sauvegarder le token CinetPay
    await this.subRepo.update(saved.id, { cinetpayPaymentToken: paymentData.paymentToken });

    return {
      transactionId: saved.id,
      paymentUrl: paymentData.paymentUrl,
      paymentToken: paymentData.paymentToken,
    };
  }

  // ── Initier un paiement de pack crédits ─────────────────
  async initiateCreditPack(userId: string, packId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const pack = [...SMS_PACKS, ...WA_PACKS].find(p => p.id === packId);
    if (!pack) throw new BadRequestException('Pack invalide');

    const type = packId.startsWith('sms') ? 'sms' : 'whatsapp';
    const cp = this.packRepo.create({
      userId, type,
      credits: pack.credits,
      amount: pack.price,
      status: 'pending',
    });
    const saved = await this.packRepo.save(cp);

    const paymentData = await this.createCinetpayPayment({
      transactionId: saved.id,
      amount: pack.price,
      description: `Pack ${type.toUpperCase()} Bantoo — ${pack.credits} crédits`,
      userId,
      userEmail: user.email,
      userName: user.name,
      returnUrl: `${this.config.get('FRONTEND_URL')}/billing?success=true`,
      notifyUrl: `${this.config.get('API_URL')}/billing/webhook/cinetpay`,
    });

    await this.packRepo.update(saved.id, { cinetpayPaymentToken: paymentData.paymentToken });

    return {
      transactionId: saved.id,
      paymentUrl: paymentData.paymentUrl,
      paymentToken: paymentData.paymentToken,
    };
  }

  // ── Webhook CinetPay ─────────────────────────────────────
  async handleWebhook(body: any) {
    this.logger.log(`CinetPay webhook reçu: ${JSON.stringify(body)}`);

    const { cpm_trans_id, cpm_payment_token, cpm_result, cpm_trans_status } = body;

    // Vérifier le paiement auprès de CinetPay
    const verified = await this.verifyCinetpayPayment(cpm_payment_token);
    if (!verified || verified.code !== '00') {
      this.logger.warn(`Paiement non vérifié: ${cpm_payment_token}`);
      return { status: 'failed' };
    }

    // Trouver la transaction (abonnement ou pack)
    const sub = await this.subRepo.findOne({ where: { id: cpm_trans_id } });
    if (sub) return this.confirmSubscription(sub);

    const pack = await this.packRepo.findOne({ where: { id: cpm_trans_id } });
    if (pack) return this.confirmCreditPack(pack);

    this.logger.warn(`Transaction introuvable: ${cpm_trans_id}`);
    return { status: 'not_found' };
  }

  private async confirmSubscription(sub: Subscription) {
    if (sub.status === 'paid') return { status: 'already_paid' };

    const plan = PLANS[sub.plan];
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 1); // +1 mois

    // Créditer l'utilisateur
    await this.userRepo.update(sub.userId, {
      plan: sub.plan,
      smsCredits: plan.sms,
      whatsappCredits: plan.whatsapp,
      planExpiresAt: expiresAt,
    });

    await this.subRepo.update(sub.id, {
      status: 'paid',
      paidAt: new Date(),
      expiresAt,
    });

    await this.auditService.log(sub.userId,'billing.subscirbe.paid',{
      plan: sub.plan, amount:sub.amount
    })

    this.logger.log(`Abonnement ${sub.plan} activé pour user ${sub.userId}`);
    return { status: 'paid' };
  }

  private async confirmCreditPack(pack: CreditPack) {
    if (pack.status === 'paid') return { status: 'already_paid' };

    // Ajouter les crédits
    const field = pack.type === 'sms' ? 'smsCredits' : 'whatsappCredits';
    const user = await this.userRepo.findOne({ where: { id: pack.userId } });
    if (!user) return { status: 'user_not_found' };

    await this.userRepo.update(pack.userId, {
      [field]: user[field] + pack.credits,
    });

    await this.packRepo.update(pack.id, { status: 'paid', paidAt: new Date() });

    await this.auditService.log(pack.userId,'billing.pack.paid',{
      type:pack.type, crédits:pack.credits
    }); 
    this.logger.log(`Pack ${pack.type} +${pack.credits} crédits pour user ${pack.userId}`);
    return { status: 'paid' };
  }

  // ── Vérifier les crédits avant envoi ────────────────────
  async checkAndDeductCredits(userId: string, channel: 'sms' | 'whatsapp', count = 1): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return false;

    const field = channel === 'sms' ? 'smsCredits' : 'whatsappCredits';
    if (user[field] < count) return false;

    await this.userRepo.update(userId, { [field]: user[field] - count });
    return true;
  }

  // ── CinetPay API ─────────────────────────────────────────
  private async createCinetpayPayment(params: {
    transactionId: string; amount: number; description: string;
    userId: string; userEmail: string; userName: string;
    returnUrl: string; notifyUrl: string;
  }) {
    const apiKey  = this.config.get<string>('CINETPAY_API_KEY');
    const siteId  = this.config.get<string>('CINETPAY_SITE_ID');

    const res = await firstValueFrom(
      this.httpService.post('https://api-checkout.cinetpay.com/v2/payment', {
        apikey:           apiKey,
        site_id:          siteId,
        transaction_id:   params.transactionId,
        amount:           params.amount,
        currency:         'XOF',
        description:      params.description,
        return_url:       params.returnUrl,
        notify_url:       params.notifyUrl,
        customer_id:      params.userId,
        customer_email:   params.userEmail,
        customer_name:    params.userName,
        channels:         'ALL', // Orange Money + Wave + Moov + CB
        lang:             'fr',
      }),
    );

    if (res.data.code !== '201') {
      throw new BadRequestException(`CinetPay error: ${res.data.message}`);
    }

    return {
      paymentUrl:   res.data.data.payment_url,
      paymentToken: res.data.data.payment_token,
    };
  }

  private async verifyCinetpayPayment(paymentToken: string) {
    const apiKey = this.config.get<string>('CINETPAY_API_KEY');
    const siteId = this.config.get<string>('CINETPAY_SITE_ID');

    try {
      const res = await firstValueFrom(
        this.httpService.post('https://api-checkout.cinetpay.com/v2/payment/check', {
          apikey:        apiKey,
          site_id:       siteId,
          transaction_id: paymentToken,
        }),
      );
      return res.data;
    } catch (e) {
      this.logger.error('Erreur vérification CinetPay', e);
      return null;
    }
  }
  // ── MÉTHODES AJOUTÉES pour communication.controller ─────
  /** Vérifie si l'utilisateur a des crédits (sans déduire) */
  async checkCreditsOnly(userId: string, channel: 'sms' | 'whatsapp'): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return false;
    return channel === 'sms' ? user.smsCredits > 0 : user.whatsappCredits > 0;
  }

  /** Déduit N crédits après envoi réussi */
  async deductCredits(userId: string, channel: 'sms' | 'whatsapp', count = 1): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return;
    if (channel === 'sms') {
      await this.userRepo.update(userId, { smsCredits: Math.max(0, user.smsCredits - count) } as any);
    } else {
      await this.userRepo.update(userId, { whatsappCredits: Math.max(0, user.whatsappCredits - count) } as any);
    }
  }
}

  
