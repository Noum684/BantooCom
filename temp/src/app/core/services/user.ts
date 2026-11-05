import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  status: string;
  avatar?: string;
  googleId?: string;
  createdAt?: string;
  companyName?: string;
  role?: 'ADMIN' | 'MEMBER' | null;
  isMe?: boolean;
}

export interface CreateUserPayload{
  name: string;
  email: string;
  password: string;
  role?: 'ADMIN' | 'MEMBER'
}

@Injectable({ providedIn: 'root' })
export class UserService {

  constructor(private http: HttpClient) { }

  private api = `${environment.apiUrl}/users`;
  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.api);
  }
  getOne(id: string): Observable<User> {
    return this.http.get<User>(`${this.api}/${id}`);
  }
  create(data: CreateUserPayload): Observable<User> {
    return this.http.post<User>(this.api,data)
  }
  update(id: string, data: {name?:string; role?: 'ADMIN' | 'MEMBER'; status?: 'active' | 'inactive'}): Observable<User> {
    return this.http.patch<User>(`${this.api}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
  toggleStatus(id: string): Observable<any> { 
    return this.http.patch(`${this.api}/${id}/toggle-status`, {}); 
  }
}
