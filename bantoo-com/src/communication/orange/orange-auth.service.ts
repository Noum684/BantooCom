import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

const TOKEN_URL = 'https://api.orange.com/oauth/v3/token';
/** Un jeton est renouvelé quand il lui reste moins que cette marge (au plus 10 % de sa durée de vie). */
const REFRESH_MARGIN_MS = 5 * 60_000;

const unavailable = (msg: string) => new HttpException(msg, HttpStatus.SERVICE_UNAVAILABLE);

/**
 * OAuth 2.0 « client credentials » de l'API Orange :
 *   POST /oauth/v3/token   Authorization: Basic base64(client_id:client_secret)   grant_type=client_credentials
 * Le jeton (valable ~90 jours) est GARDÉ EN MÉMOIRE et réutilisé : avant, un jeton était redemandé
 * à chaque SMS, ce qui doublait les appels et expose au plafonnement du point d'accès de jetons.
 * Les renouvellements simultanés sont fusionnés en un seul appel.
 */
@Injectable()
export class OrangeAuthService {
  private readonly logger = new Logger('OrangeAuth');
  private cached: { token: string; expiresAt: number; ttl: number } | null = null;
  private inflight: Promise<string> | null = null;

  constructor(private config: ConfigService, private http: HttpService) {}

  /** « Authorization header » du portail Orange (déjà encodé) OU couple client_id / client_secret. */
  private basicHeader(): string | null {
    const raw = this.config.get<string>('ORANGE_AUTH_HEADER')?.trim();
    if (raw) return /^basic\s/i.test(raw) ? raw : `Basic ${raw}`;
    const id = this.config.get<string>('ORANGE_CLIENT_ID')?.trim();
    const secret = this.config.get<string>('ORANGE_CLIENT_SECRET')?.trim();
    return id && secret ? `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` : null;
  }

  isConfigured(): boolean {
    return !!this.basicHeader();
  }

  async getToken(force = false): Promise<string> {
    const c = this.cached;
    if (!force && c && c.expiresAt - Date.now() > Math.min(REFRESH_MARGIN_MS, c.ttl * 0.1)) return c.token;
    if (!this.inflight) this.inflight = this.fetchToken().finally(() => { this.inflight = null; });
    return this.inflight;
  }

  /**
   * À appeler quand Orange répond 401 avec ce jeton. N'efface le cache que s'il s'agit encore du MÊME jeton :
   * une requête voisine a peut-être déjà obtenu un jeton neuf.
   */
  invalidate(usedToken?: string) {
    if (!usedToken || this.cached?.token === usedToken) this.cached = null;
  }

  private async fetchToken(): Promise<string> {
    const header = this.basicHeader();
    if (!header) {
      throw unavailable('Orange SMS non configuré (ORANGE_AUTH_HEADER, ou ORANGE_CLIENT_ID + ORANGE_CLIENT_SECRET)');
    }
    try {
      const res = await firstValueFrom(
        this.http.post(TOKEN_URL, new URLSearchParams({ grant_type: 'client_credentials' }).toString(), {
          headers: { Authorization: header, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
          timeout: 10_000,
        }),
      );
      const token = res.data?.access_token;
      if (typeof token !== 'string' || !token) throw new Error('réponse sans access_token');
      // Orange renvoie expires_in sous forme de CHAÎNE (« 7776000 »).
      const seconds = Number(res.data?.expires_in);
      const ttl = (Number.isFinite(seconds) && seconds > 0 ? seconds : 3600) * 1000;
      this.cached = { token, ttl, expiresAt: Date.now() + ttl };
      this.logger.log(`Jeton Orange obtenu (valable ${Math.round(ttl / 3600_000)} h)`);
      return token;
    } catch (e: any) {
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

  /** État de la connexion, sans jamais exposer le jeton lui-même. */
  async status(refresh = false) {
    if (!this.isConfigured()) return { configured: false, ok: false, error: 'Identifiants Orange manquants' };
    try {
      await this.getToken(refresh);
      return {
        configured: true,
        ok: true,
        expiresInSeconds: this.cached ? Math.max(0, Math.round((this.cached.expiresAt - Date.now()) / 1000)) : null,
      };
    } catch (e: any) {
      return { configured: true, ok: false, error: e?.message ?? 'erreur' };
    }
  }
}
