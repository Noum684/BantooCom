import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page, Ticket } from './ticket';

export interface Payment {
  id: string;
  reference: string;
  eventId: string | null;
  merchantId: string | null;
  merchantName?: string | null;
  eventTitle?: string | null;
  payerName: string | null;
  payerPhone: string | null;
  amount: number;
  quantity: number;
  currency: string;
  method: string;
  externalRef: string | null;
  status: 'pending' | 'succeeded' | 'refunded' | 'failed';
  source?: 'manual' | 'online';
  refundedAt: string | null;
  createdAt: string;
}

export interface Commission {
  id: string;
  merchantId: string;
  merchantName?: string | null;
  paymentId: string;
  paymentReference?: string | null;
  saleAmount?: number | null;
  rate: number;
  amount: number;
  status: 'due' | 'paid' | 'cancelled';
  paidAt: string | null;
  createdAt: string;
}

export interface Refund {
  id: string;
  paymentId: string;
  paymentReference?: string | null;
  payerName?: string | null;
  amount: number;
  reason: string | null;
  createdAt: string;
}

export interface PaymentDetail extends Payment {
  tickets: Ticket[];
  commission: Commission | null;
  refunds: Refund[];
}

export interface TransactionStats {
  revenue: number;
  refunded: number;
  payments: number;
  commissionDue: number;
  commissionPaid: number;
  daily: { day: string; revenue: number }[];
  byMethod: { method: string; total: number }[];
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/transactions`;

  private params(obj: Record<string, string | number | undefined | null>) {
    let p = new HttpParams();
    for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
    return p;
  }

  list(f: { status?: string; method?: string; merchantId?: string; eventId?: string; q?: string; page?: number; limit?: number } = {}): Observable<Page<Payment>> {
    return this.http.get<Page<Payment>>(`${this.api}/payments`, { params: this.params(f) });
  }
  /** Export CSV des paiements (mêmes filtres que la liste). */
  exportCsv(f: { status?: string; method?: string; merchantId?: string; eventId?: string; q?: string } = {}): Observable<Blob> {
    return this.http.get(`${this.api}/payments/export`, { params: this.params(f), responseType: 'blob' });
  }
  /** Revérifie un paiement en ligne resté « en attente » auprès de CinetPay. */
  verify(id: string): Observable<{ status: string; checked: boolean }> {
    return this.http.post<{ status: string; checked: boolean }>(`${this.api}/payments/${id}/verify`, {});
  }
  get(id: string): Observable<PaymentDetail> {
    return this.http.get<PaymentDetail>(`${this.api}/payments/${id}`);
  }
  refund(id: string, reason?: string): Observable<{ refund: Refund; commissionAlreadyPaid: boolean }> {
    return this.http.post<{ refund: Refund; commissionAlreadyPaid: boolean }>(`${this.api}/payments/${id}/refund`, { reason: reason || undefined });
  }

  commissions(f: { status?: string; merchantId?: string } = {}): Observable<Commission[]> {
    return this.http.get<Commission[]>(`${this.api}/commissions`, { params: this.params(f) });
  }
  payCommission(id: string): Observable<Commission> {
    return this.http.patch<Commission>(`${this.api}/commissions/${id}/pay`, {});
  }

  refunds(): Observable<Refund[]> {
    return this.http.get<Refund[]>(`${this.api}/refunds`);
  }
  stats(): Observable<TransactionStats> {
    return this.http.get<TransactionStats>(`${this.api}/stats`);
  }
}
