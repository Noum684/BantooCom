import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TwoFactorStatus { enabled: boolean; backupCodesLeft: number }
export interface TwoFactorSetup { secret: string; otpauthUrl: string }

@Injectable({ providedIn: 'root' })
export class TwoFactorService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/auth`;

  status(): Observable<TwoFactorStatus> {
    return this.http.get<TwoFactorStatus>(`${this.api}/2fa/status`);
  }
  setup(): Observable<TwoFactorSetup> {
    return this.http.post<TwoFactorSetup>(`${this.api}/2fa/setup`, {});
  }
  enable(code: string): Observable<{ enabled: boolean; backupCodes: string[] }> {
    return this.http.post<{ enabled: boolean; backupCodes: string[] }>(`${this.api}/2fa/enable`, { code });
  }
  disable(password: string, code: string): Observable<{ enabled: boolean }> {
    return this.http.post<{ enabled: boolean }>(`${this.api}/2fa/disable`, { password, code });
  }
  regenerateBackupCodes(code: string): Observable<{ backupCodes: string[] }> {
    return this.http.post<{ backupCodes: string[] }>(`${this.api}/2fa/backup-codes`, { code });
  }
  /** 2e étape de connexion (public) : jeton temporaire + code. */
  login(twoFactorToken: string, code: string): Observable<{ access_token: string; user: any }> {
    return this.http.post<{ access_token: string; user: any }>(`${this.api}/2fa/login`, { twoFactorToken, code });
  }
  /** Révoque tous les jetons de l'utilisateur (déconnexion de tous les appareils). */
  logoutAll(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/logout-all`, {});
  }
}
