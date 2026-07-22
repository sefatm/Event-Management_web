import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AppNotification {
  id: number;
  recipient: string;
  subject: string;
  module: string;
  reference_id: number | null;
  status: 'SENT' | 'FAILED';
  error_message?: string;
  created_at: string;
  is_read: boolean;
}

export interface NotificationSummary {
  unread: number;
  failed: number;
  mailConfigured: boolean;
  mailEnabled: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly api = `${environment.apiUrl}/notifications`;
  constructor(private http: HttpClient) {}
  recent(limit = 8): Observable<AppNotification[]> { return this.http.get<AppNotification[]>(`${this.api}/recent?limit=${limit}`); }
  summary(): Observable<NotificationSummary> { return this.http.get<NotificationSummary>(`${this.api}/summary`); }
  markAllRead(): Observable<{updated: number}> { return this.http.patch<{updated: number}>(`${this.api}/read-all`, {}); }
}
