import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.prod';

export const SMS_MAX_LENGTH = 160;

export interface Template {
  id: string;
  name: string;
  content: string;
  type: string; // 'sms' | 'whatsapp'
  imageUrl?: string;
  createdAt?: string;
}


@Injectable({ providedIn: 'root' })
export class TemplateService {
  constructor(private http: HttpClient) { }
  private api = `${environment.apiUrl}/templates`;

  getAll(): Observable<Template[]> {
    return this.http.get<Template[]>(this.api);
  }
  getOne(id: string): Observable<Template> {
    return this.http.get<Template>(`${this.api}/${id}`);
  }
  create(data: Partial<Template>): Observable<Template> {
    return this.http.post<Template>(this.api, data);
  }
  update(id: string, data: Partial<Template>): Observable<Template> {
    return this.http.patch<Template>(`${this.api  }/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  /** Upload une image pour template WhatsApp, retourne { imageUrl } */
  uploadImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ imageUrl: string }>(`${this.api}/upload-image`, formData);
  }
}
