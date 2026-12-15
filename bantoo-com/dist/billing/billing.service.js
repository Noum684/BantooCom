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
var BillingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = exports.fromCinetpayId = exports.toCinetpayId = exports.WA_PACKS = exports.SMS_PACKS = exports.PLANS = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
const subscription_entity_1 = require("./entities/subscription.entity");
const credit_pack_entity_1 = require("./entities/credit-pack.entity");
const user_entity_1 = require("../auth/user/entities/user.entity");
const audit_service_1 = require("../audit/audit.service");
exports.PLANS = {
    free: { name: 'Gratuit', sms: 500, whatsapp: 200, price: 0 },
    starter: { name: 'Starter', sms: 5000, whatsapp: 2000, price: 5000 },
    business: { name: 'Business', sms: 20000, whatsapp: 8000, price: 15000 },
    enterprise: { name: 'Enterprise', sms: 999999, whatsapp: 999999, price: 0 },
};
exports.SMS_PACKS = [
    { id: 'sms_1000', credits: 1000, price: 2000 },
    { id: 'sms_5000', credits: 5000, price: 8000 },
    { id: 'sms_10000', credits: 10000, price: 14000 },
];
exports.WA_PACKS = [
    { id: 'wa_500', credits: 500, price: 2500 },
    { id: 'wa_2000', credits: 2000, price: 9000 },
    { id: 'wa_5000', credits: 5000, price: 20000 },
];
const FIELD = { sms: 'smsCredits', whatsapp: 'whatsappCredits' };
const toCinetpayId = (uuid) => uuid.replace(/-/g, '');
exports.toCinetpayId = toCinetpayId;
const fromCinetpayId = (s) => {
    if (typeof s !== 'string' || !/^[0-9a-fA-F]{32}$/.test(s))
        return null;
    const h = s.toLowerCase();
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
exports.fromCinetpayId = fromCinetpayId;
const METHOD_MAP = {
    OM: 'orange_money', ORANGE: 'orange_money', OMCI: 'orange_money', OMML: 'orange_money',
    MOOV: 'moov_money', FLOOZ: 'moov_money',
    WAVECI: 'wave', WAVE: 'wave',
    VISA: 'card', MASTERCARD: 'card', CARD: 'card', CREDIT_CARD: 'card',
};
let BillingService = BillingService_1 = class BillingService {
    constructor(subRepo, packRepo, userRepo, dataSource, httpService, config, auditService) {
        this.subRepo = subRepo;
        this.packRepo = packRepo;
        this.userRepo = userRepo;
        this.dataSource = dataSource;
        this.httpService = httpService;
        this.config = config;
        this.auditService = auditService;
        this.logger = new common_1.Logger(BillingService_1.name);
    }
    async getBillingInfo(userId) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        const [history, packs] = await Promise.all([
            this.subRepo.find({ where: { userId }, order: { createdAt: 'DESC' }, take: 20 }),
            this.packRepo.find({ where: { userId }, order: { createdAt: 'DESC' }, take: 20 }),
        ]);
        return {
            plan: user.plan,
            planName: exports.PLANS[user.plan]?.name || 'Gratuit',
            smsCredits: user.smsCredits,
            whatsappCredits: user.whatsappCredits,
            planExpiresAt: user.planExpiresAt,
            autoRenew: user.autoRenew,
            plans: exports.PLANS,
            smsPacks: exports.SMS_PACKS,
            waPacks: exports.WA_PACKS,
            history,
            packs,
        };
    }
    async initiateSubscription(userId, plan) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        const planData = exports.PLANS[plan];
        if (!planData)
            throw new common_1.BadRequestException('Plan invalide');
        if (planData.price === 0)
            throw new common_1.BadRequestException('Ce plan est gratuit');
        const saved = await this.subRepo.save(this.subRepo.create({ userId, plan, amount: planData.price, currency: 'XOF', status: 'pending' }));
        const cpId = (0, exports.toCinetpayId)(saved.id);
        try {
            const payment = await this.createCinetpayPayment({
                transactionId: cpId,
                amount: planData.price,
                description: `Abonnement Bantoo ${planData.name}`,
                userId, userEmail: user.email, userName: user.name,
            });
            await this.subRepo.update(saved.id, { cinetpayPaymentToken: payment.paymentToken, cinetpayTransactionId: cpId });
            return { transactionId: saved.id, paymentUrl: payment.paymentUrl, paymentToken: payment.paymentToken };
        }
        catch (e) {
            await this.subRepo.update(saved.id, { status: 'failed' });
            throw e;
        }
    }
    async initiateCreditPack(userId, packId) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        const pack = [...exports.SMS_PACKS, ...exports.WA_PACKS].find((p) => p.id === packId);
        if (!pack)
            throw new common_1.BadRequestException('Pack invalide');
        const type = packId.startsWith('sms') ? 'sms' : 'whatsapp';
        const saved = await this.packRepo.save(this.packRepo.create({ userId, type, credits: pack.credits, amount: pack.price, status: 'pending' }));
        const cpId = (0, exports.toCinetpayId)(saved.id);
        try {
            const payment = await this.createCinetpayPayment({
                transactionId: cpId,
                amount: pack.price,
                description: `Pack ${type.toUpperCase()} Bantoo - ${pack.credits} credits`,
                userId, userEmail: user.email, userName: user.name,
            });
            await this.packRepo.update(saved.id, { cinetpayPaymentToken: payment.paymentToken, cinetpayTransactionId: cpId });
            return { transactionId: saved.id, paymentUrl: payment.paymentUrl, paymentToken: payment.paymentToken };
        }
        catch (e) {
            await this.packRepo.update(saved.id, { status: 'failed' });
            throw e;
        }
    }
    async handleWebhook(body) {
        const id = (0, exports.fromCinetpayId)(body?.cpm_trans_id);
        if (!id)
            return { status: 'ignored' };
        return this.finalizeById(id);
    }
    async verifyPending(userId) {
        const since = new Date(Date.now() - 48 * 3600_000);
        const [subs, packs] = await Promise.all([
            this.subRepo.find({ where: { userId, status: 'pending', createdAt: (0, typeorm_2.MoreThan)(since) } }),
            this.packRepo.find({ where: { userId, status: 'pending', createdAt: (0, typeorm_2.MoreThan)(since) } }),
        ]);
        let confirmed = 0;
        for (const t of [...subs, ...packs]) {
            const r = await this.finalizeById(t.id);
            if (r.status === 'paid')
                confirmed++;
        }
        return { checked: subs.length + packs.length, confirmed };
    }
    async finalizeById(id) {
        const sub = await this.subRepo.findOne({ where: { id } });
        if (sub)
            return this.finalizeSubscription(sub);
        const pack = await this.packRepo.findOne({ where: { id } });
        if (pack)
            return this.finalizeCreditPack(pack);
        this.logger.warn(`Transaction introuvable: ${id}`);
        return { status: 'not_found' };
    }
    async finalizeSubscription(sub) {
        if (sub.status !== 'pending')
            return { status: sub.status === 'paid' ? 'already_paid' : sub.status };
        const check = await this.checkCinetpay((0, exports.toCinetpayId)(sub.id));
        const verdict = this.judge(check, sub.amount, sub.id);
        if (verdict === 'failed') {
            await this.markFailed(this.subRepo, sub.id);
            return { status: 'failed' };
        }
        if (verdict !== 'paid')
            return { status: 'pending' };
        const plan = exports.PLANS[sub.plan];
        const won = await this.dataSource.transaction(async (m) => {
            const r = await m.getRepository(subscription_entity_1.Subscription).update({ id: sub.id, status: 'pending' }, { status: 'paid', paidAt: new Date(), paymentMethod: this.methodOf(check) });
            if (!r.affected)
                return false;
            const users = m.getRepository(user_entity_1.User);
            const user = await users.findOne({ where: { id: sub.userId } });
            if (!user)
                return false;
            const base = user.planExpiresAt && new Date(user.planExpiresAt) > new Date() && user.plan === sub.plan
                ? new Date(user.planExpiresAt) : new Date();
            const expiresAt = new Date(base);
            expiresAt.setMonth(expiresAt.getMonth() + 1);
            await users.update(sub.userId, { plan: sub.plan, planExpiresAt: expiresAt });
            await users.increment({ id: sub.userId }, 'smsCredits', plan.sms);
            await users.increment({ id: sub.userId }, 'whatsappCredits', plan.whatsapp);
            await m.getRepository(subscription_entity_1.Subscription).update(sub.id, { expiresAt });
            return true;
        });
        if (!won)
            return { status: 'already_paid' };
        await this.auditService.log(sub.userId, 'billing.subscription.paid', { plan: sub.plan, amount: sub.amount });
        this.logger.log(`Abonnement ${sub.plan} activé pour user ${sub.userId}`);
        return { status: 'paid' };
    }
    async finalizeCreditPack(pack) {
        if (pack.status !== 'pending')
            return { status: pack.status === 'paid' ? 'already_paid' : pack.status };
        const check = await this.checkCinetpay((0, exports.toCinetpayId)(pack.id));
        const verdict = this.judge(check, pack.amount, pack.id);
        if (verdict === 'failed') {
            await this.markFailed(this.packRepo, pack.id);
            return { status: 'failed' };
        }
        if (verdict !== 'paid')
            return { status: 'pending' };
        const won = await this.dataSource.transaction(async (m) => {
            const r = await m.getRepository(credit_pack_entity_1.CreditPack).update({ id: pack.id, status: 'pending' }, { status: 'paid', paidAt: new Date() });
            if (!r.affected)
                return false;
            await m.getRepository(user_entity_1.User).increment({ id: pack.userId }, FIELD[pack.type], pack.credits);
            return true;
        });
        if (!won)
            return { status: 'already_paid' };
        await this.auditService.log(pack.userId, 'billing.pack.paid', { type: pack.type, credits: pack.credits, amount: pack.amount });
        this.logger.log(`Pack ${pack.type} +${pack.credits} crédits pour user ${pack.userId}`);
        return { status: 'paid' };
    }
    judge(check, expectedAmount, id) {
        if (!check)
            return 'pending';
        const status = check.data?.status;
        if (check.code === '00' && status === 'ACCEPTED') {
            if (Number(check.data?.amount) !== expectedAmount) {
                this.logger.error(`Montant incohérent pour ${id}: ${check.data?.amount} ≠ ${expectedAmount}`);
                return 'pending';
            }
            return 'paid';
        }
        if (['REFUSED', 'CANCELED', 'CANCELLED', 'EXPIRED'].includes(status ?? ''))
            return 'failed';
        return 'pending';
    }
    methodOf(check) {
        const raw = (check?.data?.payment_method ?? '').toUpperCase();
        return METHOD_MAP[raw] ?? (Object.entries(METHOD_MAP).find(([k]) => raw.startsWith(k))?.[1]);
    }
    async markFailed(repo, id) {
        await repo.update({ id, status: 'pending' }, { status: 'failed' });
    }
    async checkAndDeductCredits(userId, channel, count = 1) {
        if (!Number.isInteger(count) || count <= 0)
            return false;
        const col = FIELD[channel];
        const r = await this.userRepo
            .createQueryBuilder()
            .update(user_entity_1.User)
            .set({ [col]: () => `"${col}" - ${count}` })
            .where('id = :userId AND "' + col + '" >= :count', { userId, count })
            .execute();
        return (r.affected ?? 0) > 0;
    }
    async refundCredits(userId, channel, count = 1) {
        if (!Number.isInteger(count) || count <= 0)
            return;
        await this.userRepo.increment({ id: userId }, FIELD[channel], count);
    }
    async checkCreditsOnly(userId, channel) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            return false;
        return user[FIELD[channel]] > 0;
    }
    async deductCredits(userId, channel, count = 1) {
        if (!Number.isInteger(count) || count <= 0)
            return;
        const col = FIELD[channel];
        await this.userRepo
            .createQueryBuilder()
            .update(user_entity_1.User)
            .set({ [col]: () => `GREATEST("${col}" - ${count}, 0)` })
            .where('id = :userId', { userId })
            .execute();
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
    async createCinetpayPayment(params) {
        const { apikey, site_id, front, api } = this.cinetpayConfig();
        const description = params.description.replace(/[#/$_&<>"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
        let res;
        try {
            res = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-checkout.cinetpay.com/v2/payment', {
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
                channels: 'ALL',
                lang: 'fr',
            }, { timeout: 15_000 }));
        }
        catch (e) {
            this.logger.error(`CinetPay injoignable : ${e?.code ?? e?.message}`);
            throw new common_1.ServiceUnavailableException('Service de paiement injoignable, réessayez dans un instant');
        }
        if (res.data?.code !== '201') {
            throw new common_1.BadRequestException(`Paiement refusé : ${res.data?.message ?? 'erreur CinetPay'}`);
        }
        return { paymentUrl: res.data.data.payment_url, paymentToken: res.data.data.payment_token };
    }
    async checkCinetpay(transactionId) {
        try {
            const { apikey, site_id } = this.cinetpayConfig();
            const res = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-checkout.cinetpay.com/v2/payment/check', { apikey, site_id, transaction_id: transactionId }, { timeout: 15_000 }));
            return res.data;
        }
        catch (e) {
            this.logger.warn(`Vérification CinetPay impossible : ${e?.code ?? e?.message}`);
            return null;
        }
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = BillingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __param(1, (0, typeorm_1.InjectRepository)(credit_pack_entity_1.CreditPack)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        axios_1.HttpService,
        config_1.ConfigService,
        audit_service_1.AuditService])
], BillingService);
//# sourceMappingURL=billing.service.js.map