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
exports.OrangeAuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const TOKEN_URL = 'https://api.orange.com/oauth/v3/token';
const REFRESH_MARGIN_MS = 5 * 60_000;
const unavailable = (msg) => new common_1.HttpException(msg, common_1.HttpStatus.SERVICE_UNAVAILABLE);
let OrangeAuthService = class OrangeAuthService {
    constructor(config, http) {
        this.config = config;
        this.http = http;
        this.logger = new common_1.Logger('OrangeAuth');
        this.cached = null;
        this.inflight = null;
    }
    basicHeader() {
        const raw = this.config.get('ORANGE_AUTH_HEADER')?.trim();
        if (raw)
            return /^basic\s/i.test(raw) ? raw : `Basic ${raw}`;
        const id = this.config.get('ORANGE_CLIENT_ID')?.trim();
        const secret = this.config.get('ORANGE_CLIENT_SECRET')?.trim();
        return id && secret ? `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` : null;
    }
    isConfigured() {
        return !!this.basicHeader();
    }
    async getToken(force = false) {
        const c = this.cached;
        if (!force && c && c.expiresAt - Date.now() > Math.min(REFRESH_MARGIN_MS, c.ttl * 0.1))
            return c.token;
        if (!this.inflight)
            this.inflight = this.fetchToken().finally(() => { this.inflight = null; });
        return this.inflight;
    }
    invalidate(usedToken) {
        if (!usedToken || this.cached?.token === usedToken)
            this.cached = null;
    }
    async fetchToken() {
        const header = this.basicHeader();
        if (!header) {
            throw unavailable('Orange SMS non configuré (ORANGE_AUTH_HEADER, ou ORANGE_CLIENT_ID + ORANGE_CLIENT_SECRET)');
        }
        try {
            const res = await (0, rxjs_1.firstValueFrom)(this.http.post(TOKEN_URL, new URLSearchParams({ grant_type: 'client_credentials' }).toString(), {
                headers: { Authorization: header, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
                timeout: 10_000,
            }));
            const token = res.data?.access_token;
            if (typeof token !== 'string' || !token)
                throw new Error('réponse sans access_token');
            const seconds = Number(res.data?.expires_in);
            const ttl = (Number.isFinite(seconds) && seconds > 0 ? seconds : 3600) * 1000;
            this.cached = { token, ttl, expiresAt: Date.now() + ttl };
            this.logger.log(`Jeton Orange obtenu (valable ${Math.round(ttl / 3600_000)} h)`);
            return token;
        }
        catch (e) {
            const status = e?.response?.status;
            if (status === 400 || status === 401) {
                this.logger.error(`Jeton Orange refusé (HTTP ${status}) : ${e?.response?.data?.error ?? ''} ${e?.response?.data?.error_description ?? ''}`.trim());
                throw unavailable('Identifiants Orange invalides : vérifiez ORANGE_CLIENT_ID / ORANGE_CLIENT_SECRET (ou ORANGE_AUTH_HEADER)');
            }
            if (!e?.response) {
                this.logger.error(`Orange injoignable (jeton) : ${e?.code ?? e?.message}`);
                throw unavailable('Service Orange injoignable, réessayez dans un instant');
            }
            this.logger.error(`Orange indisponible (jeton) : HTTP ${status}`);
            throw unavailable('Service Orange momentanément indisponible');
        }
    }
    async status(refresh = false) {
        if (!this.isConfigured())
            return { configured: false, ok: false, error: 'Identifiants Orange manquants' };
        try {
            await this.getToken(refresh);
            return {
                configured: true,
                ok: true,
                expiresInSeconds: this.cached ? Math.max(0, Math.round((this.cached.expiresAt - Date.now()) / 1000)) : null,
            };
        }
        catch (e) {
            return { configured: true, ok: false, error: e?.message ?? 'erreur' };
        }
    }
};
exports.OrangeAuthService = OrangeAuthService;
exports.OrangeAuthService = OrangeAuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService, axios_1.HttpService])
], OrangeAuthService);
//# sourceMappingURL=orange-auth.service.js.map