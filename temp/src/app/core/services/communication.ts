import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type Channel = 'sms' | 'whatsapp';

export interface SendResult {
  success: boolean;
  messageId?: string;
  error?: string;
  [key: string]: unknown;
}

/** Envoi unitaire de SMS / WhatsApp (POST /communication/sms | /communication/whatsapp). */
@Injectable({ providedIn: 'root' })
export class CommunicationService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/communication`;

  send(channel: Channel, phone: string, message: string): Observable<SendResult> {
    return this.http.post<SendResult>(`${this.api}/${channel}`, { phone, message });
  }

  sendSms(phone: string, message: string): Observable<SendResult> {
    return this.send('sms', phone, message);
  }

  sendWhatsapp(phone: string, message: string): Observable<SendResult> {
    return this.send('whatsapp', phone, message);
  }
}
