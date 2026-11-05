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
let CommunicationService = class CommunicationService {
    constructor(config, httpService) {
        this.config = config;
        this.httpService = httpService;
    }
    async sendSms(phone, message) {
        const clientId = this.config.get('ORANGE_CLIENT_ID');
        const clientSecret = this.config.get('ORANGE_CLIENT_SECRET');
        const senderName = this.config.get('ORANGE_SENDER_NAME') || 'Bantoo';
        if (!clientId || !clientSecret) {
            throw new common_1.HttpException('Orange SMS non configuré (ORANGE_CLIENT_ID / ORANGE_CLIENT_SECRET manquants)', common_1.HttpStatus.SERVICE_UNAVAILABLE);
        }
        const tokenRes = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api.orange.com/oauth/v3/token', 'grant_type=client_credentials', {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
            },
        }));
        const accessToken = tokenRes.data.access_token;
        const smsRes = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`https://api.orange.com/smsmessaging/v1/outbound/tel%3A%2B${senderName}/requests`, {
            outboundSMSMessageRequest: {
                address: `tel:${phone}`,
                senderAddress: `tel:+${senderName}`,
                outboundSMSTextMessage: { message },
            },
        }, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
        }));
        return {
            success: true,
            messageId: smsRes.data?.outboundSMSMessageRequest?.resourceURL,
            provider: 'orange',
        };
    }
    async sendWhatsApp(phone, message) {
        const token = this.config.get('META_WHATSAPP_TOKEN');
        const phoneNumberId = this.config.get('META_PHONE_NUMBER_ID');
        if (!token || !phoneNumberId) {
            throw new common_1.HttpException('WhatsApp non configuré (META_WHATSAPP_TOKEN / META_PHONE_NUMBER_ID manquants)', common_1.HttpStatus.SERVICE_UNAVAILABLE);
        }
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        const res = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
            messaging_product: 'whatsapp',
            to: cleanPhone,
            type: 'text',
            text: { preview_url: false, body: message },
        }, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        }));
        return {
            success: true,
            messageId: res.data?.messages?.[0]?.id,
            provider: 'meta_whatsapp',
        };
    }
    async sendCampaignMessage(channel, phone, message) {
        try {
            if (channel === 'sms') {
                return await this.sendSms(phone, message);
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
        axios_1.HttpService])
], CommunicationService);
//# sourceMappingURL=communication.service.js.map