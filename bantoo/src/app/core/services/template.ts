import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export const SMS_MAX_LENGTH = 160;

export interface Template {
  id: string;
  name: string;
  content: string;
  type: string; // 'sms' | 'whatsapp'
  imageUrl?: string;
  createdAt?: string;
}

const API = 'http://localhost:3000/templates';

@Injectable({ providedIn: 'root' })
export class TemplateService {
  constructor(private http: HttpClient) { }

  getAll(): Observable<Template[]> {
    return this.http.get<Template[]>(API);
  }
  getOne(id: string): Observable<Template> {
    return this.http.get<Template>(`${API}/${id}`);
  }
  create(data: Partial<Template>): Observable<Template> {
    return this.http.post<Template>(API, data);
  }
  update(id: string, data: Partial<Template>): Observable<Template> {
    return this.http.patch<Template>(`${API}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }

  /** Upload une image pour template WhatsApp, retourne { imageUrl } */
  uploadImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ imageUrl: string }>(`${API}/upload-image`, formData);
  }
}
