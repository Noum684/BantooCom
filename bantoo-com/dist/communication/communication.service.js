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
exports.CommunicationService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const orange_sms_service_1 = require("./orange/orange-sms.service");
let CommunicationService = class CommunicationService {
    constructor(config, httpService, orangeSms) {
        this.config = config;
        this.httpService = httpService;
        this.orangeSms = orangeSms;
        this.logger = new common_1.Logger('Communication');
    }
    async sendSms(phone, message, senderName) {
        const r = await this.orangeSms.send(phone, message, { senderName });
        return { success: true, messageId: r.messageId, provider: 'orange', senderName: r.senderName };
    }
    sendPlatformSms(phone, message) {
        return this.sendSms(phone, message);
    }
    async sendWhatsApp(phone, message) {
        const token = this.config.get('META_WHATSAPP_TOKEN');
        const phoneNumberId = this.config.get('META_PHONE_NUMBER_ID');
        if (!token || !phoneNumberId) {
            throw new common_1.HttpException('WhatsApp non configuré (META_WHATSAPP_TOKEN / META_PHONE_NUMBER_ID manquants)', common_1.HttpStatus.SERVICE_UNAVAILABLE);
        }
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        try {
            const res = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
                messaging_product: 'whatsapp',
                to: cleanPhone,
                type: 'text',
                text: { preview_url: false, body: message },
            }, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                timeout: 15_000,
            }));
            return { success: true, messageId: res.data?.messages?.[0]?.id, provider: 'meta_whatsapp' };
        }
        catch (e) {
            if (!e?.response) {
                this.logger.error(`WhatsApp injoignable : ${e?.code ?? e?.message}`);
                throw new common_1.HttpException('Service WhatsApp injoignable, réessayez dans un instant', common_1.HttpStatus.SERVICE_UNAVAILABLE);
            }
            const code = e.response.data?.error?.code;
            this.logger.error(`WhatsApp : HTTP ${e.response.status} (code ${code ?? '?'}) ${e.response.data?.error?.message ?? ''}`);
            if (e.response.status === 401 || code === 190) {
                throw new common_1.HttpException('Jeton WhatsApp invalide ou expiré : contactez l\'administrateur', common_1.HttpStatus.SERVICE_UNAVAILABLE);
            }
            throw new common_1.HttpException(e.response.data?.error?.message ?? 'Message refusé par WhatsApp', common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async sendCampaignMessage(channel, phone, message, senderName) {
        try {
            if (channel === 'sms') {
                return await this.sendSms(phone, message, senderName);
            }
            else {
                return await this.sendWhatsApp(phone, message);
            }
        }
        catch (err) {
            return {
                success: false,
                error: err.message,
                phone,
            };
        }
    }
};
exports.CommunicationService = CommunicationService;
exports.CommunicationService = CommunicationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        axios_1.HttpService,
        orange_sms_service_1.OrangeSmsService])
], CommunicationService);
//# sourceMappingURL=communication.service.js.map