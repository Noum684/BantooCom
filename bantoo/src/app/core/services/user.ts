import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface User {
  id: string;
  name: string;
  email: string;
  status: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = 'http://localhost:3000/users';
  constructor(private http: HttpClient) { }

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.api);
  }
  getOne(id: string): Observable<User> {
    return this.http.get<User>(`${this.api}/${id}`);
  }
  update(id: string, data: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.api}/${id}`, data);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
