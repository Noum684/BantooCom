import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Provider {
  id: string;
  name: string;
  type: string;
  apiKey?: string;
  apiSecret?: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class ProviderService {
  private api = `${environment.apiUrl}/providers`;
  constructor(private http: HttpClient) { }
  getAll(): Observable<Provider[]> { 
    return this.http.get<Provider[]>(this.api); 
  }
  getOne(id: string): Observable<Provider> { 
    return this.http.get<Provider>(`${this.api}/${id}`); 
  }
  create(data: Partial<Provider>): Observable<Provider> { 
    return this.http.post<Provider>(this.api, data); 
  }
  update(id: string, data: Partial<Provider>): Observable<Provider> { 
    return this.http.patch<Provider>(`${this.api}/${id}`, data); 
  }
  delete(id: string): Observable<void> { 
    return this.http.delete<void>(`${this.api}/${id}`); 
  }
  setDefault(id: string): Observable<any> { 
    return this.http.post(`${this.api}/${id}/set-default`, {}); 
  }
}