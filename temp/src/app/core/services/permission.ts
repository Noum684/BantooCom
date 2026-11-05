import { HttpClient } from '@angular/common/http';
import { Injectable} from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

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
  constructor(private http: HttpClient) { }
  getAll(): Observable<Permission[]> { 
    return this.http.get<Permission[]>(this.api); 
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