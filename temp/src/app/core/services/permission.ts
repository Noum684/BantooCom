import { HttpClient } from '@angular/common/http';
import { inject, Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PermissionInfo } from './role';

export interface Permission {
  id: string;
  name: string;
  description?: string;
  module: string;
  action: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private api = `${environment.apiUrl}/permissions`;
  private http = inject(HttpClient);
  getAll(): Observable<PermissionInfo[]> {
    return this.http.get<PermissionInfo[]>(`${environment.apiUrl}/permissions`);
  }
  getOne(id: string): Observable<Permission> { 
    return this.http.get<Permission>(`${this.api}/${id}`); 
  }
  create(data: Partial<Permission>): Observable<Permission> { 
    return this.http.post<Permission>(this.api, data); 
  }
  update(id: string, data: Partial<Permission>): Observable<Permission> { 
    return this.http.patch<Permission>(`${this.api}/${id}`, data); 
  }
  delete(id: string): Observable<void> { 
    return this.http.delete<void>(`${this.api}/${id}`); 
  }
}