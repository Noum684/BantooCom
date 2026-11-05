import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BillingInfo {
  plan: string;
  planName: string;
  smsCredits: number;
  whatsappCredits: number;
  planExpiresAt?: string;
  autoRenew: boolean;
  plans: Record<string, { name: string; sms: number; whatsapp: number; price: number }>;
  smsPacks: { id: string; credits: number; price: number }[];
  waPacks:  { id: string; credits: number; price: number }[];
  history:  any[];
}

export interface PaymentResponse {
  transactionId: string;
  paymentUrl: string;
  paymentToken: string;
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  private api = `${environment.apiUrl}/billing`;

  constructor(private http: HttpClient) {}

  getInfo(): Observable<BillingInfo> {
    return this.http.get<BillingInfo>(this.api);
  }

  subscribe(plan: string): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.api}/subscribe`, { plan });
  }

  buyCreditPack(packId: string): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.api}/credits/buy`, { packId });
  }
}