import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  createdAt?: string;
  companyId?: string | null;
  membersCount?: number;
}

export interface PermissionInfo { key: string; module: string; moduleLabel: string; action: string; label: string }

@Injectable({ providedIn: 'root' })
export class RoleService {
  private http = inject(HttpClient);

  private api = `${environment.apiUrl}/roles`;

  getAll(): Observable<Role[]> {
    return this.http.get<Role[]>(this.api);
  }

  getOne(id: string): Observable<Role> {
    return this.http.get<Role>(`${this.api}/${id}`);
  }

  getPermissions(): Observable<string[]> {
    return this.http.get<string[]>(`${this.api}/permissions`);
  }

  create(data: { name: string; description?: string; permissions: string[] }): Observable<Role> {
    return this.http.post<Role>(this.api, data);
  }

  update(id: string, data: { name: string; description?: string; permissions: string[] }): Observable<Role> {
    return this.http.patch<Role>(`${this.api}/${id}`, data);
  }

  assignPermissions(id: string, permissions: string[]): Observable<Role> {
    return this.http.post<Role>(`${this.api}/${id}/permissions`, { permissions });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  seed(): Observable<any> {
    return this.http.post(`${this.api}/seed`, {});
  }
}