import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type EventStatus = 'draft' | 'published' | 'closed' | 'cancelled';

/** Nommé TicketEvent pour ne pas masquer l'`Event` du DOM. */
export interface TicketEvent {
  id: string;
  title: string;
  description: string | null;
  venue: string | null;
  startsAt: string;
  endsAt: string | null;
  /** 0 = illimité */
  capacity: number;
  price: number;
  currency: string;
  status: EventStatus;
  sold?: number;
  used?: number;
  remaining?: number | null;
  createdAt: string;
}

export interface EventPayload {
  title: string;
  description?: string;
  venue?: string;
  startsAt: string;
  endsAt?: string;
  capacity?: number;
  price?: number;
  status?: EventStatus;
}

@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/ticketing/events`;

  list(status?: string): Observable<TicketEvent[]> {
    return this.http.get<TicketEvent[]>(this.api, { params: status ? { status } : {} });
  }
  get(id: string): Observable<TicketEvent> {
    return this.http.get<TicketEvent>(`${this.api}/${id}`);
  }
  create(data: EventPayload): Observable<TicketEvent> {
    return this.http.post<TicketEvent>(this.api, data);
  }
  update(id: string, data: Partial<EventPayload>): Observable<TicketEvent> {
    return this.http.patch<TicketEvent>(`${this.api}/${id}`, data);
  }
  remove(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }
}
