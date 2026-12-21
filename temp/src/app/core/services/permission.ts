import { HttpClient } from '@angular/common/http';
import { inject, Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PermissionInfo } from './role';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private http = inject(HttpClient);

  /** Catalogue en lecture seule : les permissions sont définies dans le code du serveur. */
  getAll(): Observable<PermissionInfo[]> {
    return this.http.get<PermissionInfo[]>(`${environment.apiUrl}/permissions`);
  }
}
