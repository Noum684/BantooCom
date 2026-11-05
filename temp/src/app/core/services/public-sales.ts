import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PublicEvent {
  id: string;
  title: string;
  description: string | null;
  venue: string | null;
  startsAt: string;
  endsAt: string | null;
  price: number;
  currency: string;
  /** null = places illimitées */
  remaining: number | null;
  soldOut: boolean;
  over: boolean;
  companyName: string | null;
}

export interface CheckoutPayload {
  quantity: number;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  /** Identifiant du marchand parrain (lien de parrainage). */
  ref?: string;
}

export interface Order {
  id: string;
  reference: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  amount: number;
  currency: string;
  quantity: number;
  buyerName: string | null;
  event: { id: string; title: string; venue: string | null; startsAt: string } | null;
  tickets: { code: string; holderName: string; status: string }[];
  expiresAt: string | null;
}

/** Routes publiques (sans compte) : /public/... */
@Injectable({ providedIn: 'root' })
export class PublicSalesService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/public`;

  event(id: string): Observable<PublicEvent> {
    return this.http.get<PublicEvent>(`${this.api}/events/${id}`);
  }
  checkout(id: string, data: CheckoutPayload): Observable<{ orderId: string; paymentUrl: string | null }> {
    return this.http.post<{ orderId: string; paymentUrl: string | null }>(`${this.api}/events/${id}/checkout`, data);
  }
  order(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.api}/orders/${id}`);
  }
}
