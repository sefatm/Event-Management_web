// src/app/services/user.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PagedResult } from '../models/pagination.model';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'Admin' | 'Organizer' | 'Attendee';
  status: 'Active' | 'Inactive' | 'Banned';
  joinDate: string;
  profileImage?: string;
}

export interface UserFilter {
  search?: string;
  role?: string;
  status?: string;
  sort?: string;
  dir?: 'ASC' | 'DESC';
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly api = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  /** Plain list — used by dashboard (no params). */
  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.api);
  }

  /** Paginated + filtered list — used by Users page. */
  search(filter: UserFilter): Observable<PagedResult<User>> {
    let params = new HttpParams();
    if (filter.search) params = params.set('search', filter.search);
    if (filter.role)   params = params.set('role',   filter.role);
    if (filter.status) params = params.set('status', filter.status);
    if (filter.sort)   params = params.set('sort',   filter.sort);
    if (filter.dir)    params = params.set('dir',    filter.dir);
    params = params.set('page', String(filter.page ?? 0));
    params = params.set('size', String(filter.size ?? 10));
    return this.http.get<PagedResult<User>>(this.api, { params });
  }

  add(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(this.api, user);
  }

  /**
   * Full update — sends name, email, phone, role, status.
   * Backend preserves joinDate server-side.
   */
  update(id: number, user: Omit<User, 'id' | 'joinDate'>): Observable<User> {
    return this.http.put<User>(`${this.api}/${id}`, user);
  }

  updateProfile(id: number, user: Pick<User, 'name' | 'email' | 'phone'>): Observable<User> {
    return this.http.put<User>(`${environment.apiUrl}/profile/${id}`, user);
  }

  /**
   * Quick status-only update — for ban / activate / deactivate actions.
   */
  updateStatus(id: number, status: User['status']): Observable<User> {
    return this.http.patch<User>(`${this.api}/${id}/status`, { status });
  }

  uploadPhoto(id: number, file: File): Observable<{ profileImage: string }> {
    const data = new FormData();
    data.append('file', file);
    return this.http.post<{ profileImage: string }>(`${environment.apiUrl}/profile/${id}/photo`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
