import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TicketEvent } from './event';

export type TicketStatus = 'reserved' | 'valid' | 'used' | 'cancelled' | 'refunded';
export type ScanResultKey = 'valid' | 'already_used' | 'invalid' | 'cancelled' | 'wrong_event';

export interface ScanLog {
  id: string;
  eventId: string | null;
  ticketId: string | null;
  code: string;
  result: ScanResultKey;
  holderName?: string | null;
  scannedAt: string;
}

export interface Ticket {
  id: string;
  eventId: string;
  event?: TicketEvent;
  code: string;
  holderName: string;
  holderPhone: string | null;
  holderEmail: string | null;
  price: number;
  status: TicketStatus;
  merchantId: string | null;
  paymentId: string | null;
  usedAt: string | null;
  createdAt: string;
  scans?: ScanLog[];
}

export interface Page<T> { items: T[]; total: number; page: number; limit: number }

export interface ScanResponse { result: ScanResultKey; scan: ScanLog; ticket: Ticket | null }

export interface SalePayload {
  eventId: string;
  quantity: number;
  holderName: string;
  holderPhone?: string;
  holderEmail?: string;
  merchantId?: string;
  method?: string;
  externalRef?: string;
}
export interface SaleResult { payment: any | null; tickets: Ticket[]; commission: any | null }

export interface TicketStats {
  sold: number;
  used: number;
  voided: number;
  revenue: number;
  attendance: number;
  daily: { day: string; tickets: number; revenue: number }[];
  scans: Partial<Record<ScanResultKey, number>>;
  topEvents: { id: string; title: string; status: string; sold: number; used: number; capacity: number; startsAt: string }[];
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/ticketing`;

  private params(obj: Record<string, string | number | undefined | null>) {
    let p = new HttpParams();
    for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
    return p;
  }

  list(f: { eventId?: string; status?: string; q?: string; page?: number; limit?: number } = {}): Observable<Page<Ticket>> {
    return this.http.get<Page<Ticket>>(`${this.api}/tickets`, { params: this.params(f) });
  }
  get(id: string): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.api}/tickets/${id}`);
  }
  cancel(id: string): Observable<Ticket> {
    return this.http.patch<Ticket>(`${this.api}/tickets/${id}/cancel`, {});
  }
  send(id: string, channel: 'sms' | 'whatsapp'): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.api}/tickets/${id}/send`, { channel });
  }
  /** Vente : ticket(s) + paiement + commission (POST /transactions/sales). */
  sell(data: SalePayload): Observable<SaleResult> {
    return this.http.post<SaleResult>(`${environment.apiUrl}/transactions/sales`, data);
  }

  scan(code: string, eventId?: string): Observable<ScanResponse> {
    return this.http.post<ScanResponse>(`${this.api}/scans`, { code, ...(eventId ? { eventId } : {}) });
  }
  scans(f: { eventId?: string; result?: string; limit?: number } = {}): Observable<ScanLog[]> {
    return this.http.get<ScanLog[]>(`${this.api}/scans`, { params: this.params(f) });
  }
  stats(eventId?: string): Observable<TicketStats> {
    return this.http.get<TicketStats>(`${this.api}/stats`, { params: this.params({ eventId }) });
  }
}
