import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
  campagns: number;
  campagnsSent: number;
  campagnsDraft: number;
  campagnsScheduled: number;
  messages: number;
  messagesSent: number;
  messagesPending: number;
  messagesFailed: number;
  contacts: number;
  templates: number;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  constructor(private http: HttpClient) { }

  getMyStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${environment.apiUrl}/admin/my-stats`);
  }

  getAdminStats(): Observable<DashboardStats & { users: number }> {
    return this.http.get<any>(`${environment.apiUrl}/admin/dashboard`);
  }
}
