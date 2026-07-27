import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ContactModel {
  id: string;
  name: string;
  phone: string;
  email: string;
  status?: string;
  createdAt?: string;
}

export interface BulkImportResult { created: number; skipped: number; total: number; }

const API = 'http://localhost:3000/contacts';

@Injectable({ providedIn: 'root' })
export class ContactService {
  constructor(private http: HttpClient) { }
  getAll(): Observable<ContactModel[]> {
    return this.http.get<ContactModel[]>(API);
  }
  getOne(id: string): Observable<ContactModel> {
    return this.http.get<ContactModel>(`${API}/${id}`);
  }
  create(data: Partial<ContactModel>): Observable<ContactModel> {
    return this.http.post<ContactModel>(API, data);
  }
  createBulk(contacts: Partial<ContactModel>[]): Observable<BulkImportResult> {
    return this.http.post<BulkImportResult>(`${API}/bulk`, { contacts });
  }
  update(id: string, data: Partial<ContactModel>): Observable<ContactModel> {
    return this.http.patch<ContactModel>(`${API}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }
}
