// src/app/services/booking.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PagedResult } from '../models/pagination.model';

export interface Booking {
  id: number;
  userName: string;
  eventName: string;
  date: string;
  seats: number;
  total: number;
  status: 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface BookingFilter {
  search?: string;
  status?: string;
  sort?: string;
  dir?: 'ASC' | 'DESC';
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly api = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.api);
  }

  search(filter: BookingFilter): Observable<PagedResult<Booking>> {
    let params = new HttpParams();
    if (filter.search) params = params.set('search', filter.search);
    if (filter.status) params = params.set('status', filter.status);
    if (filter.sort)   params = params.set('sort',   filter.sort);
    if (filter.dir)    params = params.set('dir',    filter.dir);
    params = params.set('page', String(filter.page ?? 0));
    params = params.set('size', String(filter.size ?? 10));
    return this.http.get<PagedResult<Booking>>(this.api, { params });
  }

  add(booking: Omit<Booking, 'id'>): Observable<Booking> {
    return this.http.post<Booking>(this.api, booking);
  }

  updateStatus(id: number, status: Booking['status']): Observable<Booking> {
    return this.http.patch<Booking>(`${this.api}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
