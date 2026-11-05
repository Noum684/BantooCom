import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ConsentStatus {
  version: string;
  accepted: boolean;
  acceptedAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class ConsentService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/legal/consent`;

  status(): Observable<ConsentStatus> {
    return this.http.get<ConsentStatus>(this.api);
  }

  accept(version: string): Observable<ConsentStatus> {
    return this.http.post<ConsentStatus>(this.api, { version, terms: true, privacy: true, cookies: true });
  }
}
