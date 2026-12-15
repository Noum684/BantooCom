import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type PurchaseKind = 'sms' | 'whatsapp' | 'subscription';

export interface Page<T> { items: T[]; total: number; page: number; limit: number }

export interface AdminOverview {
  days: number;
  users: { total: number; active: number; suspended: number; new7: number; new30: number; active30: number; admins: number; smsBalance: number; waBalance: number };
  byPlan: { plan: string; count: number }[];
  messages: { total: number; sent: number; failed: number; pending: number };
  byChannel: { channel: string; total: number; sent: number }[];
  campaigns: { total: number; scheduled: number };
  revenue: { total: number; last30: number; orders: number };
  revenueByKind: { kind: PurchaseKind; total: number; credits: number; orders: number }[];
  daily: { day: string; newUsers: number; revenue: number; messagesSent: number }[];
  topBuyers: { id: string; name: string; email: string; totalSpent: number; orders: number }[];
  recentPurchases: Purchase[];
}

export interface AdminUser {
  id: string; name: string; email: string; status: string; plan: string;
  smsCredits: number; whatsappCredits: number; planExpiresAt: string | null;
  createdAt: string; lastLoginAt: string | null; isPlatformAdmin: boolean; twoFactorEnabled: boolean;
  companyName: string | null; campaignsCount: number; messagesCount: number; totalSpent: number;
}

export interface Purchase {
  id: string; kind: PurchaseKind; credits: number | null; plan: string | null; amount: number; status: string;
  paymentMethod: string | null; cinetpayTransactionId: string | null; paidAt: string | null; createdAt: string;
  userId: string; userName: string; userEmail: string;
}

export interface PurchasePage extends Page<Purchase> {
  summary: { total: number; paidAmount: number; paidCount: number; pendingCount: number; smsCredits: number; waCredits: number };
}

export interface AdminUserDetail {
  user: AdminUser & { autoRenew: boolean; viaGoogle: boolean; companyPhone: string | null; companyEmail: string | null };
  stats: { campaigns: number; contacts: number; messages: number; sent: number; failed: number };
  purchases: Purchase[];
  totalSpent: number;
  activity: ActivityItem[];
  campaigns: { id: string; name: string; type: string; status: string; createdAt: string; messages: number }[];
}

export interface ActivityItem {
  id: string; action: string; meta: Record<string, any> | null; ip: string | null; userAgent?: string | null; created: string;
  userId?: string | null; userName?: string | null; userEmail?: string | null;
}

export interface Filters { [k: string]: string | number | null | undefined }

const params = (f: Filters = {}) => {
  let p = new HttpParams();
  for (const [k, v] of Object.entries(f)) if (v !== null && v !== undefined && v !== '') p = p.set(k, String(v));
  return p;
};

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/admin/platform`;

  overview(days = 30): Observable<AdminOverview> { return this.http.get<AdminOverview>(`${this.api}/overview`, { params: params({ days }) }); }
  users(f: Filters): Observable<Page<AdminUser>> { return this.http.get<Page<AdminUser>>(`${this.api}/users`, { params: params(f) }); }
  user(id: string): Observable<AdminUserDetail> { return this.http.get<AdminUserDetail>(`${this.api}/users/${id}`); }
  setStatus(id: string, status: 'active' | 'inactive', reason?: string) { return this.http.patch(`${this.api}/users/${id}/status`, { status, reason }); }
  adjustCredits(id: string, channel: 'sms' | 'whatsapp', amount: number, reason: string) { return this.http.post<{ smsCredits: number; whatsappCredits: number }>(`${this.api}/users/${id}/credits`, { channel, amount, reason }); }
  setPlan(id: string, plan: string, expiresAt?: string) { return this.http.patch(`${this.api}/users/${id}/plan`, { plan, ...(expiresAt ? { expiresAt } : {}) }); }
  setAdmin(id: string, isPlatformAdmin: boolean) { return this.http.patch(`${this.api}/users/${id}/admin`, { isPlatformAdmin }); }
  purchases(f: Filters): Observable<PurchasePage> { return this.http.get<PurchasePage>(`${this.api}/purchases`, { params: params(f) }); }
  exportPurchases(f: Filters): Observable<Blob> { return this.http.get(`${this.api}/purchases/export`, { params: params(f), responseType: 'blob' }); }
  recheck(id: string) { return this.http.post<{ status: string }>(`${this.api}/purchases/${id}/recheck`, {}); }
  activity(f: Filters): Observable<Page<ActivityItem>> { return this.http.get<Page<ActivityItem>>(`${this.api}/activity`, { params: params(f) }); }
  activityActions(): Observable<string[]> { return this.http.get<string[]>(`${this.api}/activity/actions`); }
}
