import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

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


@Injectable({ providedIn: 'root' })
export class CampagnService {
  constructor(private http: HttpClient) { }

  private api = `${environment.apiUrl}/campagns`;
  getAll(): Observable<Campagn[]> {
    return this.http.get<Campagn[]>(this.api);
  }
  getOne(id: string): Observable<Campagn> {
    return this.http.get<Campagn>(`${this.api}/${id}`);
  }
  create(data: CreateCampagnDto): Observable<Campagn> {
    return this.http.post<Campagn>(this.api, data);
  }
  update(id: string, data: Partial<Campagn>): Observable<Campagn> {
    return this.http.patch<Campagn>(`${this.api}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
  send(id: string): Observable<{ sent: number; campagnId: string;targetGroup: string | null  }> {
    return this.http.post<any>(`${this.api}/${id}/send`, {});
  }
  schedule(id: string, scheduledAt: string): Observable<Campagn> {
    return this.http.patch<Campagn>(`${this.api}/${id}`, { scheduledAt, status: 'scheduled' });
  }
}
