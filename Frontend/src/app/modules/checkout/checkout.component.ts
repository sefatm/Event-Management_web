import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { CheckoutEvent, PaymentFlowService } from 'src/app/services/payment-flow.service';

@Component({ selector: 'app-checkout', templateUrl: './checkout.component.html', styleUrls: ['./checkout.component.css'] })
export class CheckoutComponent implements OnInit {
  event: CheckoutEvent | null = null;
  seats = 1;
  ticketType = 'General';
  method = 'bKash Demo';
  couponCode = '';
  appliedCoupon = '';
  discount = 0;
  loading = true;
  paying = false;
  error = '';
  couponMessage = '';
  simulateFailure = false;

  constructor(private route: ActivatedRoute, public router: Router, private payments: PaymentFlowService, public auth: AuthService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.seats = Math.max(1, Number(this.route.snapshot.queryParamMap.get('seats') || 1));
    this.payments.checkout(id).subscribe({
      next: e => {
        this.event = e;
        this.seats = Math.min(this.seats, e.availableSeats || 1);
        this.ticketType = e.ticketCategories?.[0] || 'General';
        this.loading = false;
      },
      error: err => { this.error = err?.error?.message || 'Checkout could not be loaded.'; this.loading = false; }
    });
  }

  get selectedTicketPrice(): number {
    if (!this.event) return 0;
    return Number(this.event.ticketCategoryPrices?.[this.ticketType] ?? this.event.price ?? 0);
  }

  get subtotal(): number { return this.selectedTicketPrice * this.seats; }
  get serviceCharge(): number { return this.subtotal === 0 ? 0 : Math.round(this.subtotal * 0.02 * 100) / 100; }
  get total(): number { return Math.max(0, this.subtotal + this.serviceCharge - this.discount); }

  changeSeats(delta: number): void {
    if (!this.event) return;
    this.seats = Math.min(this.event.availableSeats, Math.max(1, this.seats + delta));
    this.clearCoupon();
  }

  applyCoupon(): void {
    if (!this.couponCode.trim()) return;
    this.couponMessage = '';
    this.error = '';
    this.payments.applyCoupon(this.couponCode, this.subtotal).subscribe({
      next: r => { this.discount = Number(r.discount); this.appliedCoupon = r.code; this.couponMessage = `Coupon ${r.code} applied.`; },
      error: err => { this.discount = 0; this.appliedCoupon = ''; this.error = err?.error?.message || err?.error?.error || 'Coupon could not be applied.'; }
    });
  }

  clearCoupon(): void { this.discount = 0; this.appliedCoupon = ''; this.couponMessage = ''; }

  changeTicketType(category: string): void {
    this.ticketType = category;
    this.clearCoupon();
  }

  pay(): void {
    if (!this.event || this.paying || this.seats < 1) return;
    this.paying = true; this.error = '';
    this.payments.pay({
      eventId: this.event.id,
      seats: this.seats,
      ticketType: this.ticketType,
      method: this.event.price === 0 ? 'Free' : this.method,
      couponCode: this.appliedCoupon,
      simulateFailure: this.simulateFailure
    }).subscribe({
      next: result => this.router.navigate(['/payment-success'], { queryParams: { paymentId: result.paymentId } }),
      error: err => { this.paying = false; this.error = err?.error?.message || 'Payment failed. Please try again.'; }
    });
  }
}
