import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PagedResult } from '../models/pagination.model';

export interface DashboardStats {
  totalUsers: number;
  totalEvents: number;
  bookings: number;
  revenue: number;
}

export interface Vendor {
  id: number;
  name: string;
  service: string;
  contact: string;
  rating: number;
  status: string;
  city: string;
  events: number;
}

export interface VendorFilter {
  search?: string;
  city?: string;
  status?: string;
  sort?: string;
  dir?: 'ASC' | 'DESC';
  page?: number;
  size?: number;
}

export interface Payment {
  id: number;
  user: string;
  event: string;
  amount: number;
  method: string;
  date: string;
  status: 'Success' | 'Successful' | 'Pending' | 'Failed' | 'Refund Requested' | 'Refunded';
}

export interface FinanceSummary {
  gross: number;
  refunded: number;
  commissionRate: number;
  commission: number;
  withdrawnOrPending: number;
  availableToWithdraw: number;
}

export interface RefundRequest {
  id: number;
  ticket_id: number;
  payment_id: number;
  booking_id: number;
  amount: number;
  reason: string;
  status: string;
  ticket_no: string;
  event_name: string;
  user_name: string;
  transaction_id: string;
  payment_method: string;
  refund_method?: string;
  refund_reference?: string;
}

export interface WithdrawalRequest {
  id: number;
  organizer_id: number;
  organizer_name?: string;
  organizer_email?: string;
  amount: number;
  method: string;
  account_no: string;
  status: string;
  admin_note?: string;
  requested_at: string;
  processed_at?: string;
}

export interface Review {
  id: number;
  user: string;
  event: string;
  rating: number;
  comment: string;
  date: string;
  avatar: string;
}

export interface SystemSettings {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  bookingEnabled: boolean;
  paymentEnabled: boolean;
  reviewEnabled: boolean;
  autoConfirmBookings: boolean;
  currency: string;
  platformFeePercent: number;
  cancellationWindowHours: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.api}/dashboard/stats`);
  }

  getVendors(): Observable<Vendor[]> {
    return this.http.get<Vendor[]>(`${this.api}/vendors`);
  }

  searchVendors(filter: VendorFilter): Observable<PagedResult<Vendor>> {
    let params = new HttpParams();
    if (filter.search) params = params.set('search', filter.search);
    if (filter.city) params = params.set('city', filter.city);
    if (filter.status) params = params.set('status', filter.status);
    if (filter.sort) params = params.set('sort', filter.sort);
    if (filter.dir) params = params.set('dir', filter.dir);
    params = params.set('page', String(filter.page ?? 0));
    params = params.set('size', String(filter.size ?? 10));
    return this.http.get<PagedResult<Vendor>>(`${this.api}/vendors`, { params });
  }

  addVendor(vendor: Omit<Vendor, 'id'>): Observable<Vendor> {
    return this.http.post<Vendor>(`${this.api}/vendors`, vendor);
  }

  updateVendor(id: number, vendor: Omit<Vendor, 'id'>): Observable<Vendor> {
    return this.http.put<Vendor>(`${this.api}/vendors/${id}`, vendor);
  }

  updateVendorStatus(id: number, status: string): Observable<Vendor> {
    return this.http.patch<Vendor>(`${this.api}/vendors/${id}/status`, { status });
  }

  deleteVendor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/vendors/${id}`);
  }

  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.api}/payments`);
  }

  getFinanceSummary(): Observable<FinanceSummary> {
    return this.http.get<FinanceSummary>(`${this.api}/finance/summary`);
  }

  getRefunds(): Observable<RefundRequest[]> {
    return this.http.get<RefundRequest[]>(`${this.api}/finance/refunds`);
  }

  updateRefund(id: number, action: 'APPROVE' | 'REJECT', note = ''): Observable<any> {
    return this.http.patch<any>(`${this.api}/finance/refunds/${id}/status`, { action, note });
  }

  getWithdrawals(): Observable<WithdrawalRequest[]> {
    return this.http.get<WithdrawalRequest[]>(`${this.api}/finance/withdrawals`);
  }

  requestWithdrawal(amount: number, method: string, accountNo: string): Observable<any> {
    return this.http.post<any>(`${this.api}/finance/withdrawals`, { amount, method, accountNo });
  }

  updateWithdrawal(id: number, status: 'Approved' | 'Paid' | 'Rejected', note = ''): Observable<any> {
    return this.http.patch<any>(`${this.api}/finance/withdrawals/${id}/status`, { status, note });
  }

  getReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.api}/reviews`);
  }

  getSettings(): Observable<SystemSettings> {
    return this.http.get<SystemSettings>(`${this.api}/settings`);
  }

  updateSettings(settings: SystemSettings): Observable<SystemSettings> {
    return this.http.put<SystemSettings>(`${this.api}/settings`, settings);
  }
}
