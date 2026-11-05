import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type ConsentOrigin = 'import' | 'form' | 'api' | 'manual' | 'opt_in';
export interface ContactModel {
  id: string;
  name: string;
  phone: string;
  email?: string;
  hasConsent: boolean;
  consentOrigin?: ConsentOrigin;
  consentDate?: string;
  consentNote?: string;
  optedOut: boolean;
  optedOutAt?: string;
  optedOutReason?: string;
  tags?: string[];
  customFields?: Record<string, any>;
  // status?: string;
  createdAt?: string;
}

export interface ConsentStats {
  total: number;
  consented: number;
  optedOut: number;
  noConsent: number;
  reachable: number;
}
export interface BulkImportResult {
  created: number;
  skipped: number;
  total: number;
  errors: string[];
}


@Injectable({ providedIn: 'root' })
export class ContactService {
  constructor(private http: HttpClient) { }

  private api = `${environment.apiUrl}/contacts`;

  getAll(filters?: { search?: string; hasConsent?: boolean; optedOut?: boolean }): Observable<ContactModel[]> {
    let params = new HttpParams();
    if (filters?.search !== undefined) params = params.set('search', filters.search);
    if (filters?.hasConsent !== undefined) params = params.set('hasConsent', String(filters.hasConsent));
    if (filters?.optedOut !== undefined) params = params.set('optedOut', String(filters.optedOut));
    return this.http.get<ContactModel[]>(this.api, { params });
  }

  getOne(id: string): Observable<ContactModel> {
    return this.http.get<ContactModel>(`${this.api}/${id}`);
  }

  create(data: Partial<ContactModel>): Observable<ContactModel> {
    return this.http.post<ContactModel>(this.api, data);
  }

  update(id: string, data: Partial<ContactModel>): Observable<ContactModel> {
    return this.http.patch<ContactModel>(`${this.api}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  optOut(id: string, reason?: string): Observable<any> {
    return this.http.post(`${this.api}/${id}/opt-out`, { reason });
  }
  grantConsent(id: string, origin: ConsentOrigin, note?: string): Observable<ContactModel> {
    return this.http.patch<ContactModel>(`${this.api}/${id}`, {
      hasConsent: true, consentOrigin: origin, consentNote: note,
    });
  }
  createBulk(contacts: Partial<ContactModel>[]): Observable<BulkImportResult> {
    return this.http.post<BulkImportResult>(`${this.api}/bulk`, contacts);
  }
  getConsentStats(): Observable<ConsentStats> {
    return this.http.get<ConsentStats>(`${this.api}/stats/consent`)
  }
}
