import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SmartRecord {
  id?: number; module: string; title: string; category?: string; owner?: string; contact?: string;
  eventName?: string; startDate?: string; endDate?: string; amount?: number | null; capacity?: number | null;
  status?: string; location?: string; details?: string; createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class SmartRecordService {
  private readonly api = 'http://localhost:8080/api/smart-records';
  constructor(private http: HttpClient) {}
  list(module: string, search = ''): Observable<SmartRecord[]> {
    let params = new HttpParams().set('module', module);
    if (search.trim()) params = params.set('search', search.trim());
    return this.http.get<SmartRecord[]>(this.api, { params });
  }
  create(record: SmartRecord): Observable<SmartRecord> { return this.http.post<SmartRecord>(this.api, record); }
  update(id: number, record: SmartRecord): Observable<SmartRecord> { return this.http.put<SmartRecord>(`${this.api}/${id}`, record); }
  updateStatus(id: number, status: string): Observable<SmartRecord> { return this.http.patch<SmartRecord>(`${this.api}/${id}/status`, { status }); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.api}/${id}`); }
}
