import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CommunicationService {
  constructor(
    private config: ConfigService,
    private httpService: HttpService,
  ) {}

  /* ── ORANGE SMS ─────────────────────────────────────────────── */
  async sendSms(phone: string, message: string) {
    const clientId     = this.config.get<string>('ORANGE_CLIENT_ID');
    const clientSecret = this.config.get<string>('ORANGE_CLIENT_SECRET');
    const senderName   = this.config.get<string>('ORANGE_SENDER_NAME') || 'Bantoo';

    if (!clientId || !clientSecret) {
      throw new HttpException(
        'Orange SMS non configuré (ORANGE_CLIENT_ID / ORANGE_CLIENT_SECRET manquants)',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // 1. Obtenir le token OAuth Orange
    const tokenRes = await firstValueFrom(
      this.httpService.post(
        'https://api.orange.com/oauth/v3/token',
        'grant_type=client_credentials',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
          },
        },
      ),
    );

    const accessToken = tokenRes.data.access_token;

    // 2. Envoyer le SMS
    const smsRes = await firstValueFrom(
      this.httpService.post(
        `https://api.orange.com/smsmessaging/v1/outbound/tel%3A%2B${senderName}/requests`,
        {
          outboundSMSMessageRequest: {
            address:            `tel:${phone}`,
            senderAddress:      `tel:+${senderName}`,
            outboundSMSTextMessage: { message },
          },
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return {
      success: true,
      messageId: smsRes.data?.outboundSMSMessageRequest?.resourceURL,
      provider: 'orange',
    };
  }

  /* ── META WHATSAPP CLOUD API ────────────────────────────────── */
  async sendWhatsApp(phone: string, message: string) {
    const token         = this.config.get<string>('META_WHATSAPP_TOKEN');
    const phoneNumberId = this.config.get<string>('META_PHONE_NUMBER_ID');

    if (!token || !phoneNumberId) {
      throw new HttpException(
        'WhatsApp non configuré (META_WHATSAPP_TOKEN / META_PHONE_NUMBER_ID manquants)',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // Nettoyer le numéro (enlever +, espaces, tirets)
    const cleanPhone = phone.replace(/[^0-9]/g, '');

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
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return {
      success: true,
      messageId: res.data?.messages?.[0]?.id,
      provider: 'meta_whatsapp',
    };
  }

  /* ── ENVOI DE CAMPAGNE ──────────────────────────────────────── */
  async sendCampaignMessage(channel: 'sms' | 'whatsapp', phone: string, message: string) {
    try {
      if (channel === 'sms') {
        return await this.sendSms(phone, message);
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