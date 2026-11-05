import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Marchant {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  commissionRate: number;
  status: 'active' | 'suspended';
  sales?: number;
  revenue?: number;
  commissionDue?: number;
  commissionPaid?: number;
  recentPayments?: any[];
  createdAt: string;
}

export interface MarchantPayload {
  name: string;
  phone?: string;
  email?: string;
  commissionRate: number;
}

@Injectable({ providedIn: 'root' })
export class MarchantService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/transactions/merchants`;

  list(): Observable<Marchant[]> {
    return this.http.get<Marchant[]>(this.api);
  }
  get(id: string): Observable<Marchant> {
    return this.http.get<Marchant>(`${this.api}/${id}`);
  }
  create(data: MarchantPayload): Observable<Marchant> {
    return this.http.post<Marchant>(this.api, data);
  }
  update(id: string, data: Partial<MarchantPayload> & { status?: 'active' | 'suspended' }): Observable<Marchant> {
    return this.http.patch<Marchant>(`${this.api}/${id}`, data);
  }
  remove(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }
  /** Solde toutes les commissions dues du marchand. */
  payCommissions(id: string): Observable<{ count: number; total: number }> {
    return this.http.post<{ count: number; total: number }>(`${environment.apiUrl}/transactions/commissions/pay-merchant/${id}`, {});
  }
}
