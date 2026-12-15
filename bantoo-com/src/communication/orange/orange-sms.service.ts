import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { OrangeAuthService } from './orange-auth.service';
import { maskPhone, normalizePhone } from '../../common/phone';

const API = 'https://api.orange.com';
const unavailable = (msg: string) => new HttpException(msg, HttpStatus.SERVICE_UNAVAILABLE);

/** Nom d'expéditeur affiché : 3 à 11 caractères alphanumériques (limite GSM). */
export const SENDER_NAME_RE = /^[A-Za-z0-9]{3,11}$/;

@Injectable()
export class OrangeSmsService {
  private readonly logger = new Logger('OrangeSms');

  constructor(
    private config: ConfigService,
    private http: HttpService,
    private auth: OrangeAuthService,
  ) { }

  /**
   * - senderNumber : le NUMÉRO rattaché à votre contrat Orange (ORANGE_SENDER_ADDRESS), exigé dans l'URL et
   *   dans senderAddress. (Avant, c'était le NOM « Bantoo » qui y était placé : Orange refuse cette adresse.)
   * - senderName : le nom affiché au destinataire (ID expéditeur), optionnel.
   */
  private sender() {
    const cfgNumber = this.config.get<string>('ORANGE_SENDER_ADDRESS') ?? '';
    const legacy = this.config.get<string>('ORANGE_SENDER_NAME') ?? '';
    // Compatibilité : ORANGE_SENDER_NAME contenait déjà le numéro pour certains déploiements.
    const numberSource = cfgNumber || (/^[+\d\s]+$/.test(legacy) ? legacy : '');
    const senderNumber = numberSource.replace(/^tel:/i, '').replace(/\D/g, '');
    if (!senderNumber) {
      throw unavailable('Orange SMS : numéro expéditeur non configuré (ORANGE_SENDER_ADDRESS, ex. +2230000)');
    }
    const named = this.config.get<string>('ORANGE_DEFAULT_SENDER_NAME') || (SENDER_NAME_RE.test(legacy) && !/^\d+$/.test(legacy) ? legacy : '');
    return { senderNumber, defaultName: named && SENDER_NAME_RE.test(named) ? named : undefined };
  }

  async send(to: string, message: string, opts: { senderName?: string } = {}) {
    const phone = normalizePhone(to);
    if (!phone) throw new BadRequestException('Numéro de téléphone invalide (format international attendu, ex. +22374399449)');
    const text = (message ?? '').trim();
    if (!text) throw new BadRequestException('Le message est vide');
    if (text.length > 1000) throw new BadRequestException('Message trop long (1 000 caractères maximum)');

    const { senderNumber, defaultName } = this.sender();
    const senderName = opts.senderName && SENDER_NAME_RE.test(opts.senderName) ? opts.senderName : defaultName;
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

    // 2 tentatives : si Orange répond 401 (jeton révoqué/expiré), on en demande un neuf et on rejoue UNE fois.
    for (let attempt = 0; attempt < 2; attempt++) {
      const token = await this.auth.getToken();
      try {
        const res = await firstValueFrom(
          this.http.post(url, body, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 15_000,
          }),
        );
        return {
          messageId: res.data?.outboundSMSMessageRequest?.resourceURL as string | undefined,
          senderName,
          to: phone,
        };
      } catch (e: any) {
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

  /** Erreurs Orange → messages clairs pour l'utilisateur ; le détail technique reste dans les journaux. */
  private toHttpException(e: any, phone: string): HttpException {
    if (e instanceof HttpException) return e;
    const status: number | undefined = e?.response?.status;
    const data = e?.response?.data;
    const ex = data?.requestError?.serviceException ?? data?.requestError?.policyException;
    const detail = `${ex?.messageId ?? ''} ${ex?.text ?? data?.message ?? data?.description ?? ''}`.trim();

    if (!e?.response) {
      this.logger.error(`Orange injoignable (SMS vers ${maskPhone(phone)}) : ${e?.code ?? e?.message}`);
      return unavailable('Service SMS injoignable, réessayez dans un instant');
    }
    this.logger.error(`Orange SMS vers ${maskPhone(phone)} : HTTP ${status} ${detail}`);
    if (status === 401) return unavailable("Authentification Orange refusée : vérifiez les identifiants de l'application");
    if (status === 400) return new BadRequestException('Orange a refusé le message (numéro ou contenu invalide)');
    if (status === 403 && /quota|balance|insufficient|credit|expired|unit/i.test(JSON.stringify(data ?? ''))) {
      return unavailable("Quota SMS Orange épuisé ou contrat expiré : contactez l'administrateur");
    }
    if (status === 403) return new HttpException("Envoi refusé par Orange (expéditeur non autorisé pour ce contrat)", HttpStatus.FORBIDDEN);
    if (status === 429) return unavailable('Orange limite le débit : réessayez dans un instant');
    return new HttpException('Erreur du service SMS Orange', HttpStatus.BAD_GATEWAY);
  }

  /** Solde / validité du contrat SMS (best-effort : la structure de réponse varie selon les contrats). */
  async contracts() {
    try {
      const token = await this.auth.getToken();
      const res = await firstValueFrom(
        this.http.get(`${API}/sms/admin/v1/contracts`, { headers: { Authorization: `Bearer ${token}` }, timeout: 10_000 }),
      );
      const list: any[] = res.data?.partnerContracts?.contracts ?? [];
      return list.flatMap((c) =>
        (c.serviceContracts ?? []).map((s: any) => ({
          service: s.service, availableUnits: s.availableUnits, expires: s.expires,
        })),
      );
    } catch {
      return null;
    }
  }
}






























