import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Campagn {
  id: string;
  name: string;
  type: string;
  message: string;
  status: string;
  scheduledAt?: string;
  template?: any;
  group?: { id: string; name: string } | null;
  messages?: any[];
  createdAt?: string;
}

export interface CreateCampagnDto {
  name: string;
  type: string;
  message: string;
  templateId: string;
  groupId?: string;
}

const API = 'http://localhost:3000/campagns';

@Injectable({ providedIn: 'root' })
export class CampagnService {
  constructor(private http: HttpClient) { }
  getAll(): Observable<Campagn[]> {
    return this.http.get<Campagn[]>(API);
  }
  getOne(id: string): Observable<Campagn> {
    return this.http.get<Campagn>(`${API}/${id}`);
  }
  create(data: CreateCampagnDto): Observable<Campagn> {
    return this.http.post<Campagn>(API, data);
  }
  update(id: string, data: Partial<Campagn>): Observable<Campagn> {
    return this.http.patch<Campagn>(`${API}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }
  send(id: string): Observable<{ sent: number; campagnId: string;targetGroup: string | null  }> {
    return this.http.post<any>(`${API}/${id}/send`, {});
  }
  schedule(id: string, scheduledAt: string): Observable<Campagn> {
    return this.http.patch<Campagn>(`${API}/${id}`, { scheduledAt, status: 'scheduled' });
  }
}
