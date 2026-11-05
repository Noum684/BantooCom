import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';


export interface Message {
  id: string;
  content: string;
  phone: string;
  status: string;
  contact?: any;
  campagn?: any;
  provider?: any;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class MessageService {

  constructor(private http: HttpClient) { }

  private api = `${environment.apiUrl}/messages`;

  getAll(): Observable<Message[]> {
    return this.http.get<Message[]>(this.api);
  }
  getOne(id: string): Observable<Message> {
    return this.http.get<Message>(`${this.api}/${id}`);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
