import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CheckoutEvent {
  id: number;
  name: string;
  event_date: string;
  location: string;
  category: string;
  capacity: number;
  price: number;
  status: string;
  availableSeats: number;
  paymentMethods: string[];
  ticketCategories: string[];
  ticketCategoryPrices: Record<string, number>;
}

export interface PaymentResult {
  status: string;
  bookingId: number;
  paymentId: number;
  ticketId: number;
  transactionId: string;
  ticketNo: string;
  qrToken: string;
  amount: number;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentFlowService {
  private readonly api = `${environment.apiUrl}/payment-flow`;
  constructor(private http: HttpClient) {}

  checkout(eventId: number): Observable<CheckoutEvent> {
    return this.http.get<CheckoutEvent>(`${this.api}/checkout/${eventId}`);
  }

  applyCoupon(code: string, amount: number): Observable<{ code: string; discount: number; payable: number }> {
    return this.http.post<{ code: string; discount: number; payable: number }>(`${this.api}/coupon`, { code, amount });
  }

  pay(payload: any): Observable<PaymentResult> {
    return this.http.post<PaymentResult>(`${this.api}/pay`, payload);
  }

  receipt(paymentId: number): Observable<any> {
    return this.http.get<any>(`${this.api}/receipt/${paymentId}`);
  }

  myTickets(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/tickets/my`);
  }

  qr(ticketId: number): Observable<Blob> {
    return this.http.get(`${this.api}/tickets/${ticketId}/qr`, { responseType: 'blob' });
  }

  cancelTicket(ticketId: number, reason: string): Observable<any> {
    return this.http.patch<any>(`${this.api}/tickets/${ticketId}/cancel`, { reason });
  }
}
