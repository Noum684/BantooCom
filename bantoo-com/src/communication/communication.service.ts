import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { OrangeSmsService } from './orange/orange-sms.service';

@Injectable()
export class CommunicationService {
  private readonly logger = new 
   
  Logger('Communication');

  constructor(
    private config: ConfigService,
    private httpService: HttpService,
    private orangeSms: OrangeSmsService,
  ) { }

  /* ── ORANGE SMS ─────────────────────────────────────────────── */
  /** `senderName` : l'ID expéditeur (nom affiché) du client ; à défaut, celui de la plateforme. */
  async sendSms(phone: string, message: string, senderName?: string) {
    const r = await this.orangeSms.send(phone, message, { senderName });
    return { success: true, messageId: r.messageId, provider: 'orange', senderName: r.senderName };
  }

  /** SMS envoyé PAR la plateforme (codes de vérification…) : nom d'expéditeur par défaut, aucun crédit client consommé. */
  sendPlatformSms(phone: string, message: string) {
    return this.sendSms(phone, message);
  }

  /* ── META WHATSAPP CLOUD API ────────────────────────────────── */
  async sendWhatsApp(phone: string, message: string) {
    const token = this.config.get<string>('META_WHATSAPP_TOKEN');
    const phoneNumberId = this.config.get<string>('META_PHONE_NUMBER_ID');

    if (!token || !phoneNumberId) {
      throw new HttpException(
        'WhatsApp non configuré (META_WHATSAPP_TOKEN / META_PHONE_NUMBER_ID manquants)',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // Nettoyer le numéro (enlever +, espaces, tirets)
    const cleanPhone = phone.replace(/[^0-9]/g, '');

    try {
      const res = await firstValueFrom(
        this.httpService.post(
          `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
          {
            messaging_product: 'whatsapp',
            to: cleanPhone,
            type: 'text',
            text: { preview_url: false, body: message },
          },
          {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            timeout: 15_000,
          },
        ),
      );
      return { success: true, messageId: res.data?.messages?.[0]?.id, provider: 'meta_whatsapp' };
    } catch (e: any) {
      // Avant : l'objet d'erreur axios complet (URL, en-têtes, jeton…) finissait dans les journaux et un 500 brut.
      if (!e?.response) {
        this.logger.error(`WhatsApp injoignable : ${e?.code ?? e?.message}`);
        throw new HttpException('Service WhatsApp injoignable, réessayez dans un instant', HttpStatus.SERVICE_UNAVAILABLE);
      }
      const code = e.response.data?.error?.code;
      this.logger.error(`WhatsApp : HTTP ${e.response.status} (code ${code ?? '?'}) ${e.response.data?.error?.message ?? ''}`);
      if (e.response.status === 401 || code === 190) {
        throw new HttpException('Jeton WhatsApp invalide ou expiré : contactez l\'administrateur', HttpStatus.SERVICE_UNAVAILABLE);
      }
      throw new HttpException(e.response.data?.error?.message ?? 'Message refusé par WhatsApp', HttpStatus.BAD_REQUEST);
    }
  }

  /* ── ENVOI DE CAMPAGNE ──────────────────────────────────────── */
  async sendCampaignMessage(channel: 'sms' | 'whatsapp', phone: string, message: string, senderName?: string) {
    try {
      if (channel === 'sms') {
        return await this.sendSms(phone, message, senderName);
      } else {
        return await this.sendWhatsApp(phone, message);
      }
    } catch (err: any) {
      return {
        success: false,
        error: err.message,
        phone,
      };
    }
  }
}
