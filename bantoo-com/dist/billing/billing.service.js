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
exports.BillingService = exports.WA_PACKS = exports.SMS_PACKS = exports.PLANS = void 0;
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
let BillingService = BillingService_1 = class BillingService {
    constructor(subRepo, packRepo, userRepo, httpService, config, auditService) {
        this.subRepo = subRepo;
        this.packRepo = packRepo;
        this.userRepo = userRepo;
        this.httpService = httpService;
        this.config = config;
        this.auditService = auditService;
        this.logger = new common_1.Logger(BillingService_1.name);
    }
    async getBillingInfo(userId) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        const history = await this.subRepo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: 20,
        });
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
        const sub = this.subRepo.create({
            userId,
            plan,
            amount: planData.price,
            currency: 'XOF',
            status: 'pending',
        });
        const saved = await this.subRepo.save(sub);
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
        await this.subRepo.update(saved.id, { cinetpayPaymentToken: paymentData.paymentToken });
        return {
            transactionId: saved.id,
            paymentUrl: paymentData.paymentUrl,
            paymentToken: paymentData.paymentToken,
        };
    }
    async initiateCreditPack(userId, packId) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        const pack = [...exports.SMS_PACKS, ...exports.WA_PACKS].find(p => p.id === packId);
        if (!pack)
            throw new common_1.BadRequestException('Pack invalide');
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
    async handleWebhook(body) {
        this.logger.log(`CinetPay webhook reçu: ${JSON.stringify(body)}`);
        const { cpm_trans_id, cpm_payment_token, cpm_result, cpm_trans_status } = body;
        const verified = await this.verifyCinetpayPayment(cpm_payment_token);
        if (!verified || verified.code !== '00') {
            this.logger.warn(`Paiement non vérifié: ${cpm_payment_token}`);
            return { status: 'failed' };
        }
        const sub = await this.subRepo.findOne({ where: { id: cpm_trans_id } });
        if (sub)
            return this.confirmSubscription(sub);
        const pack = await this.packRepo.findOne({ where: { id: cpm_trans_id } });
        if (pack)
            return this.confirmCreditPack(pack);
        this.logger.warn(`Transaction introuvable: ${cpm_trans_id}`);
        return { status: 'not_found' };
    }
    async confirmSubscription(sub) {
        if (sub.status === 'paid')
            return { status: 'already_paid' };
        const plan = exports.PLANS[sub.plan];
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + 1);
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
        await this.auditService.log(sub.userId, 'billing.subscirbe.paid', {
            plan: sub.plan, amount: sub.amount
        });
        this.logger.log(`Abonnement ${sub.plan} activé pour user ${sub.userId}`);
        return { status: 'paid' };
    }
    async confirmCreditPack(pack) {
        if (pack.status === 'paid')
            return { status: 'already_paid' };
        const field = pack.type === 'sms' ? 'smsCredits' : 'whatsappCredits';
        const user = await this.userRepo.findOne({ where: { id: pack.userId } });
        if (!user)
            return { status: 'user_not_found' };
        await this.userRepo.update(pack.userId, {
            [field]: user[field] + pack.credits,
        });
        await this.packRepo.update(pack.id, { status: 'paid', paidAt: new Date() });
        await this.auditService.log(pack.userId, 'billing.pack.paid', {
            type: pack.type, crédits: pack.credits
        });
        this.logger.log(`Pack ${pack.type} +${pack.credits} crédits pour user ${pack.userId}`);
        return { status: 'paid' };
    }
    async checkAndDeductCredits(userId, channel, count = 1) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            return false;
        const field = channel === 'sms' ? 'smsCredits' : 'whatsappCredits';
        if (user[field] < count)
            return false;
        await this.userRepo.update(userId, { [field]: user[field] - count });
        return true;
    }
    async createCinetpayPayment(params) {
        const apiKey = this.config.get('CINETPAY_API_KEY');
        const siteId = this.config.get('CINETPAY_SITE_ID');
        const res = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-checkout.cinetpay.com/v2/payment', {
            apikey: apiKey,
            site_id: siteId,
            transaction_id: params.transactionId,
            amount: params.amount,
            currency: 'XOF',
            description: params.description,
            return_url: params.returnUrl,
            notify_url: params.notifyUrl,
            customer_id: params.userId,
            customer_email: params.userEmail,
            customer_name: params.userName,
            channels: 'ALL',
            lang: 'fr',
        }));
        if (res.data.code !== '201') {
            throw new common_1.BadRequestException(`CinetPay error: ${res.data.message}`);
        }
        return {
            paymentUrl: res.data.data.payment_url,
            paymentToken: res.data.data.payment_token,
        };
    }
    async verifyCinetpayPayment(paymentToken) {
        const apiKey = this.config.get('CINETPAY_API_KEY');
        const siteId = this.config.get('CINETPAY_SITE_ID');
        try {
            const res = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-checkout.cinetpay.com/v2/payment/check', {
                apikey: apiKey,
                site_id: siteId,
                transaction_id: paymentToken,
            }));
            return res.data;
        }
        catch (e) {
            this.logger.error('Erreur vérification CinetPay', e);
            return null;
        }
    }
    async checkCreditsOnly(userId, channel) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            return false;
        return channel === 'sms' ? user.smsCredits > 0 : user.whatsappCredits > 0;
    }
    async deductCredits(userId, channel, count = 1) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user)
            return;
        if (channel === 'sms') {
            await this.userRepo.update(userId, { smsCredits: Math.max(0, user.smsCredits - count) });
        }
        else {
            await this.userRepo.update(userId, { whatsappCredits: Math.max(0, user.whatsappCredits - count) });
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
        axios_1.HttpService,
        config_1.ConfigService,
        audit_service_1.AuditService])
], BillingService);
//# sourceMappingURL=billing.service.js.map