import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Provider {
  id: string;
  name: string;
  type: string;
  apiKey?: string;
  isActive: boolean;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class ProviderService {
  private api = 'http://localhost:3000/providers';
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
}