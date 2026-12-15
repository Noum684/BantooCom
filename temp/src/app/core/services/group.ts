import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
export interface Group {
  id: string;
  name: string;
  description?: string;
  groupContactEntities?: { contact: { id: string; name: string; phone: string; email?: string } }[];
  createdAt?: string;
  /** Renvoyés à la création quand des contacts ont été fournis. */
  contactsAdded?: number;
  contactsSkipped?: number;
}
@Injectable({ providedIn: 'root' })
export class GroupService {
  private api = `${environment.apiUrl}/groups`;
  constructor(private http: HttpClient) { }
  getAll(): Observable<Group[]> {
    return this.http.get<Group[]>(this.api);
  }
  getOne(id: string): Observable<Group> {
    return this.http.get<Group>(`${this.api}/${id}`);
  }
  create(data: { name: string; description?: string; contactIds?: string[] }): Observable<Group> {
    return this.http.post<Group>(this.api, data);
  }
  update(id: string, data: Partial<Group>): Observable<Group> {
    return this.http.patch<Group>(`${this.api}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
  addContact(groupId: string, contactId: string): Observable<any> {
    return this.http.post(`${this.api}/${groupId}/contacts`, { contactId });
  }
  addContacts(groupId: string, contactIds: string[]): Observable<{ added: number; total: number }> {
    return this.http.post<{ added: number; total: number }>(`${this.api}/${groupId}/contacts/bulk`, { contactIds });
  }
  removeContact(groupId: string, contactId: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${groupId}/contacts/${contactId}`);
  }
}