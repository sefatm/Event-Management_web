// src/app/services/event.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AppEvent } from '../models/event.model';
import { PagedResult } from '../models/pagination.model';

export interface EventFilter {
  search?: string;
  category?: string;
  status?: string;
  approvalStatus?: string;
  sort?: string;
  dir?: 'ASC' | 'DESC';
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly api = `${environment.apiUrl}/events`;

  constructor(private http: HttpClient) {}

  /** Returns plain list — used by dashboard (no params). */
  getAll(): Observable<AppEvent[]> {
    return this.http.get<AppEvent[]>(this.api);
  }

  /** Returns paginated result — used by Events page. */
  search(filter: EventFilter): Observable<PagedResult<AppEvent>> {
    let params = new HttpParams();
    if (filter.search)   params = params.set('search',   filter.search);
    if (filter.category) params = params.set('category', filter.category);
    if (filter.status)   params = params.set('status',   filter.status);
    if (filter.approvalStatus) params = params.set('approvalStatus', filter.approvalStatus);
    if (filter.sort)     params = params.set('sort',     filter.sort);
    if (filter.dir)      params = params.set('dir',      filter.dir);
    params = params.set('page', String(filter.page ?? 0));
    params = params.set('size', String(filter.size ?? 10));
    return this.http.get<PagedResult<AppEvent>>(this.api, { params });
  }


  getById(id: number): Observable<AppEvent> {
    return this.http.get<AppEvent>(`${this.api}/${id}`);
  }

  add(event: Omit<AppEvent, 'id'>): Observable<AppEvent> {
    return this.http.post<AppEvent>(this.api, event);
  }

  update(event: AppEvent): Observable<AppEvent> {
    return this.http.put<AppEvent>(`${this.api}/${event.id}`, event);
  }

  submit(id: number): Observable<AppEvent> {
    return this.http.patch<AppEvent>(`${this.api}/${id}/submit`, {});
  }

  review(id: number, action: 'APPROVE' | 'REJECT' | 'CORRECTION', reason = ''): Observable<AppEvent> {
    return this.http.patch<AppEvent>(`${this.api}/${id}/approval`, { action, reason });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
