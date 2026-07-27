import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Group {
  id: string;
  name: string;
  description?: string;
  groupContactEntities?: any[];
  createdAt?: string;
}

const API = 'http://localhost:3000/groups';

@Injectable({ providedIn: 'root' })
export class GroupService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Group[]> {
    return this.http.get<Group[]>(API);
  }

  getOne(id: string): Observable<Group> {
    return this.http.get<Group>(`${API}/${id}`);
  }

  create(data: { name: string; description?: string }): Observable<Group> {
    return this.http.post<Group>(API, data);
  }

  update(id: string, data: Partial<Group>): Observable<Group> {
    return this.http.patch<Group>(`${API}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }

  addContact(groupId: string, contactId: string): Observable<any> {
    return this.http.post(`${API}/${groupId}/contacts`, { contactId });
  }

  removeContact(groupId: string, contactId: string): Observable<void> {
    return this.http.delete<void>(`${API}/${groupId}/contacts/${contactId}`);
  }
}