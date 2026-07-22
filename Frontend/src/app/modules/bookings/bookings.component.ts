import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { PagedResult } from 'src/app/models/pagination.model';
import { Booking, BookingFilter, BookingService } from 'src/app/services/booking.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-bookings',
  templateUrl: './bookings.component.html',
  styleUrls: ['./bookings.component.css']
})
export class BookingsComponent implements OnInit, OnDestroy {
  bookings: Booking[] = [];
  paged: PagedResult<Booking> | null = null;
  loading = false;
  errorMessage = '';
  searchInput = '';
  filter: BookingFilter = { page: 0, size: 10, dir: 'ASC' };
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  readonly STATUSES = ['Confirmed', 'Pending', 'Cancelled'] as const;
  readonly SORT_OPTIONS = [
    { value: 'id', label: 'Default' },
    { value: 'user_name', label: 'User' },
    { value: 'event_name', label: 'Event' },
    { value: 'booking_date', label: 'Date' },
    { value: 'total', label: 'Total' },
  ];

  constructor(private bookingService: BookingService, private auth: AuthService) {}

  get isAttendee(): boolean { return (this.auth.currentUser?.role || '').toLowerCase() === 'attendee'; }
  get canChangeStatus(): boolean { return !this.isAttendee; }

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      this.filter = { ...this.filter, search: value || undefined, page: 0 };
      this.loadBookings();
    });
    this.loadBookings();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBookings(): void {
    this.loading = true;
    this.errorMessage = '';
    this.bookingService.search(this.filter).subscribe({
      next: paged => {
        this.paged = paged;
        this.bookings = paged.content;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load bookings. Make sure the backend is running.';
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value.trim());
  }

  onStatusChange(status: string): void {
    this.filter = { ...this.filter, status: status || undefined, page: 0 };
    this.loadBookings();
  }

  onSortChange(sort: string): void {
    this.filter = { ...this.filter, sort: sort || undefined, page: 0 };
    this.loadBookings();
  }

  toggleDir(): void {
    this.filter = { ...this.filter, dir: this.filter.dir === 'ASC' ? 'DESC' : 'ASC', page: 0 };
    this.loadBookings();
  }

  clearFilters(): void {
    this.searchInput = '';
    this.filter = { page: 0, size: this.filter.size, dir: 'ASC' };
    this.loadBookings();
  }

  onPageSizeChange(size: number): void {
    this.filter = { ...this.filter, size, page: 0 };
    this.loadBookings();
  }

  goToPage(page: number): void {
    if (!this.paged || page < 0 || page >= this.paged.totalPages) return;
    this.filter = { ...this.filter, page };
    this.loadBookings();
  }

  get pageNumbers(): number[] {
    if (!this.paged) return [];
    const start = Math.max(0, this.paged.page - 2);
    const end = Math.min(this.paged.totalPages, start + 5);
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  get hasActiveFilters(): boolean {
    return !!(this.filter.search || this.filter.status || this.filter.sort);
  }

  updateStatus(id: number, status: string): void {
    const nextStatus = status as Booking['status'];
    this.bookingService.updateStatus(id, nextStatus).subscribe({
      next: () => this.loadBookings(),
      error: () => this.errorMessage = 'Status update failed. Please try again.'
    });
  }

  delete(id: number): void {
    if (!confirm('Delete booking?')) return;
    this.bookingService.delete(id).subscribe({
      next: () => this.loadBookings(),
      error: () => this.errorMessage = 'Delete failed. Please try again.'
    });
  }

  statusClass(status: string): string {
    const map: Record<string, string> = { Confirmed: 'success', Pending: 'warning', Cancelled: 'danger' };
    return `badge bg-${map[status] || 'secondary'}`;
  }
}
