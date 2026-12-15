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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrangeSmsService = exports.SENDER_NAME_RE = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const orange_auth_service_1 = require("./orange-auth.service");
const phone_1 = require("../../common/phone");
const API = 'https://api.orange.com';
const unavailable = (msg) => new common_1.HttpException(msg, common_1.HttpStatus.SERVICE_UNAVAILABLE);
exports.SENDER_NAME_RE = /^[A-Za-z0-9]{3,11}$/;
let OrangeSmsService = class OrangeSmsService {
    constructor(config, http, auth) {
        this.config = config;
        this.http = http;
        this.auth = auth;
        this.logger = new common_1.Logger('OrangeSms');
    }
    sender() {
        const cfgNumber = this.config.get('ORANGE_SENDER_ADDRESS') ?? '';
        const legacy = this.config.get('ORANGE_SENDER_NAME') ?? '';
        const numberSource = cfgNumber || (/^[+\d\s]+$/.test(legacy) ? legacy : '');
        const senderNumber = numberSource.replace(/^tel:/i, '').replace(/\D/g, '');
        if (!senderNumber) {
            throw unavailable('Orange SMS : numéro expéditeur non configuré (ORANGE_SENDER_ADDRESS, ex. +2230000)');
        }
        const named = this.config.get('ORANGE_DEFAULT_SENDER_NAME') || (exports.SENDER_NAME_RE.test(legacy) && !/^\d+$/.test(legacy) ? legacy : '');
        return { senderNumber, defaultName: named && exports.SENDER_NAME_RE.test(named) ? named : undefined };
    }
    async send(to, message, opts = {}) {
        const phone = (0, phone_1.normalizePhone)(to);
        if (!phone)
            throw new common_1.BadRequestException('Numéro de téléphone invalide (format international attendu, ex. +22374399449)');
        const text = (message ?? '').trim();
        if (!text)
            throw new common_1.BadRequestException('Le message est vide');
        if (text.length > 1000)
            throw new common_1.BadRequestException('Message trop long (1 000 caractères maximum)');
        const { senderNumber, defaultName } = this.sender();
        const senderName = opts.senderName && exports.SENDER_NAME_RE.test(opts.senderName) ? opts.senderName : defaultName;
        const senderUri = `tel:+${senderNumber}`;
        const url = `${API}/smsmessaging/v1/outbound/${encodeURIComponent(senderUri)}/requests`;
        const body = {
            outboundSMSMessageRequest: {
                address: `tel:${phone}`,
                senderAddress: senderUri,
                ...(senderName ? { senderName } : {}),
                outboundSMSTextMessage: { message: text },
            },
        };
        for (let attempt = 0; attempt < 2; attempt++) {
            const token = await this.auth.getToken();
            try {
                const res = await (0, rxjs_1.firstValueFrom)(this.http.post(url, body, {
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                    timeout: 15_000,
                }));
                return {
                    messageId: res.data?.outboundSMSMessageRequest?.resourceURL,
                    senderName,
                    to: phone,
                };
            }
            catch (e) {
                if (e?.response?.status === 401 && attempt === 0) {
                    this.logger.warn('Orange a refusé le jeton (401) : renouvellement puis nouvel essai');
                    this.auth.invalidate(token);
                    continue;
                }
                throw this.toHttpException(e, phone);
            }
        }
        throw unavailable('Orange : authentification impossible');
    }
    toHttpException(e, phone) {
        if (e instanceof common_1.HttpException)
            return e;
        const status = e?.response?.status;
        const data = e?.response?.data;
        const ex = data?.requestError?.serviceException ?? data?.requestError?.policyException;
        const detail = `${ex?.messageId ?? ''} ${ex?.text ?? data?.message ?? data?.description ?? ''}`.trim();
        if (!e?.response) {
            this.logger.error(`Orange injoignable (SMS vers ${(0, phone_1.maskPhone)(phone)}) : ${e?.code ?? e?.message}`);
            return unavailable('Service SMS injoignable, réessayez dans un instant');
        }
        this.logger.error(`Orange SMS vers ${(0, phone_1.maskPhone)(phone)} : HTTP ${status} ${detail}`);
        if (status === 401)
            return unavailable("Authentification Orange refusée : vérifiez les identifiants de l'application");
        if (status === 400)
            return new common_1.BadRequestException('Orange a refusé le message (numéro ou contenu invalide)');
        if (status === 403 && /quota|balance|insufficient|credit|expired|unit/i.test(JSON.stringify(data ?? ''))) {
            return unavailable("Quota SMS Orange épuisé ou contrat expiré : contactez l'administrateur");
        }
        if (status === 403)
            return new common_1.HttpException("Envoi refusé par Orange (expéditeur non autorisé pour ce contrat)", common_1.HttpStatus.FORBIDDEN);
        if (status === 429)
            return unavailable('Orange limite le débit : réessayez dans un instant');
        return new common_1.HttpException('Erreur du service SMS Orange', common_1.HttpStatus.BAD_GATEWAY);
    }
    async contracts() {
        try {
            const token = await this.auth.getToken();
            const res = await (0, rxjs_1.firstValueFrom)(this.http.get(`${API}/sms/admin/v1/contracts`, { headers: { Authorization: `Bearer ${token}` }, timeout: 10_000 }));
            const list = res.data?.partnerContracts?.contracts ?? [];
            return list.flatMap((c) => (c.serviceContracts ?? []).map((s) => ({
                service: s.service, availableUnits: s.availableUnits, expires: s.expires,
            })));
        }
        catch {
            return null;
        }
    }
};
exports.OrangeSmsService = OrangeSmsService;
exports.OrangeSmsService = OrangeSmsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        axios_1.HttpService,
        orange_auth_service_1.OrangeAuthService])
], OrangeSmsService);
//# sourceMappingURL=orange-sms.service.js.map