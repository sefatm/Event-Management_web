// src/app/modules/events/events.component.ts
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { AppEvent } from 'src/app/models/event.model';
import { PagedResult } from 'src/app/models/pagination.model';
import { EventFilter, EventService } from 'src/app/services/event.service';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-events',
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit, OnDestroy {

  // ── Data ──────────────────────────────────────────────────────────────────
  events: AppEvent[] = [];
  paged: PagedResult<AppEvent> | null = null;

  // ── State ─────────────────────────────────────────────────────────────────
  loading   = false;
  saving    = false;
  showForm  = false;
  editMode  = false;
  errorMessage = '';
  formError    = '';
  selectedEvent: AppEvent | null = null;
  form: Omit<AppEvent, 'id'> = this.emptyForm();

  // ── Filter / search / pagination ──────────────────────────────────────────
  filter: EventFilter = { page: 0, size: 10, dir: 'ASC' };
  searchInput = '';
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  readonly CATEGORIES = ['Conference', 'Exhibition', 'Concert', 'Seminar', 'Wedding', 'Competition', 'Festival'];
  readonly STATUSES   = ['Upcoming', 'Active', 'Completed', 'Cancelled'];
  readonly APPROVAL_STATUSES = ['Draft', 'Pending Review', 'Approved', 'Rejected', 'Correction Required'];
  readonly SORT_OPTIONS = [
    { value: 'id',         label: 'Default' },
    { value: 'name',       label: 'Name' },
    { value: 'event_date', label: 'Date' },
    { value: 'price',      label: 'Price' },
    { value: 'capacity',   label: 'Capacity' },
  ];

  constructor(private eventService: EventService, private auth: AuthService, private router: Router) {}

  get role(): string { return (this.auth.currentUser?.role || '').toLowerCase(); }
  get isAttendee(): boolean { return this.role === 'attendee'; }
  get isAdmin(): boolean { return this.role === 'admin'; }
  get isOrganizer(): boolean { return this.role === 'organizer'; }
  get canManage(): boolean { return this.isAdmin || this.isOrganizer; }
  viewEvent(event: AppEvent): void { if (event.id != null) this.router.navigate(['/events', event.id]); }

  ngOnInit(): void {
    // Debounce search input — fires 400 ms after user stops typing
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      this.filter = { ...this.filter, search: value || undefined, page: 0 };
      this.loadEvents();
    });

    this.loadEvents();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Load ──────────────────────────────────────────────────────────────────

  loadEvents(): void {
    this.loading = true;
    this.errorMessage = '';
    this.eventService.search(this.filter).subscribe({
      next: paged => {
        this.paged  = paged;
        this.events = paged.content;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load events. Make sure the backend is running.';
      }
    });
  }

  // ── Search / filter handlers ──────────────────────────────────────────────

  onSearchChange(value: string): void {
    this.searchSubject.next(value.trim());
  }

  onCategoryChange(category: string): void {
    this.filter = { ...this.filter, category: category || undefined, page: 0 };
    this.loadEvents();
  }

  onStatusChange(status: string): void {
    this.filter = { ...this.filter, status: status || undefined, page: 0 };
    this.loadEvents();
  }

  onApprovalStatusChange(approvalStatus: string): void {
    this.filter = { ...this.filter, approvalStatus: approvalStatus || undefined, page: 0 };
    this.loadEvents();
  }

  onSortChange(sort: string): void {
    this.filter = { ...this.filter, sort: sort || undefined, page: 0 };
    this.loadEvents();
  }

  toggleDir(): void {
    this.filter = { ...this.filter, dir: this.filter.dir === 'ASC' ? 'DESC' : 'ASC', page: 0 };
    this.loadEvents();
  }

  clearFilters(): void {
    this.searchInput = '';
    this.filter = { page: 0, size: this.filter.size, dir: 'ASC' };
    this.loadEvents();
  }

  get hasActiveFilters(): boolean {
    return !!(this.filter.search || this.filter.category || this.filter.status || this.filter.approvalStatus || this.filter.sort);
  }

  // ── Pagination ────────────────────────────────────────────────────────────

  goToPage(page: number): void {
    if (!this.paged) return;
    if (page < 0 || page >= this.paged.totalPages) return;
    this.filter = { ...this.filter, page };
    this.loadEvents();
  }

  get pageNumbers(): number[] {
    if (!this.paged) return [];
    const total = this.paged.totalPages;
    const cur   = this.paged.page;
    // Show at most 5 page buttons centred on current page
    const start = Math.max(0, cur - 2);
    const end   = Math.min(total, start + 5);
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  onPageSizeChange(size: number): void {
    this.filter = { ...this.filter, size, page: 0 };
    this.loadEvents();
  }

  // ── Form ──────────────────────────────────────────────────────────────────

  openAdd(): void {
    this.editMode = false;
    this.selectedEvent = null;
    this.form = this.emptyForm();
    this.formError = '';
    this.showForm = true;
  }

  openEdit(event: AppEvent): void {
    this.editMode = true;
    this.selectedEvent = event;
    this.form = { ...event };
    this.formError = '';
    this.showForm = true;
  }

  save(): void {
    if (!this.isFormValid()) {
      this.formError = 'Please fill all required fields with valid values.';
      return;
    }
    this.saving = true;
    this.formError = '';
    const request = this.editMode && this.selectedEvent?.id != null
      ? this.eventService.update({ ...this.form, id: this.selectedEvent.id })
      : this.eventService.add(this.form);

    request.subscribe({
      next: () => { this.saving = false; this.showForm = false; this.loadEvents(); },
      error: () => { this.saving = false; this.formError = 'Save failed. Please try again.'; }
    });
  }

  submitForApproval(event: AppEvent): void {
    if (event.id == null || !confirm('Submit this event for admin approval?')) return;
    this.eventService.submit(event.id).subscribe({
      next: () => this.loadEvents(),
      error: err => this.errorMessage = err?.error?.message || err?.error?.error || 'Could not submit the event.'
    });
  }

  review(event: AppEvent, action: 'APPROVE' | 'REJECT' | 'CORRECTION'): void {
    if (event.id == null) return;
    let reason = '';
    if (action !== 'APPROVE') {
      reason = prompt(action === 'REJECT' ? 'Enter rejection reason:' : 'Enter required corrections:')?.trim() || '';
      if (!reason) return;
    } else if (!confirm('Approve and publish this event?')) return;
    this.eventService.review(event.id, action, reason).subscribe({
      next: () => this.loadEvents(),
      error: err => this.errorMessage = err?.error?.message || err?.error?.error || 'Approval action failed.'
    });
  }

  canSubmit(event: AppEvent): boolean {
    return this.isOrganizer && ['Draft', 'Rejected', 'Correction Required'].includes(event.approvalStatus || 'Draft');
  }

  isPending(event: AppEvent): boolean {
    return (event.approvalStatus || '') === 'Pending Review';
  }

  approvalClass(status?: string | null): string {
    const map: Record<string, string> = {
      'Approved': 'success', 'Pending Review': 'warning', 'Draft': 'secondary',
      'Rejected': 'danger', 'Correction Required': 'info'
    };
    return `badge bg-${map[status || 'Draft'] || 'secondary'}`;
  }

  delete(id?: number): void {
    if (id == null || !confirm('Delete this event?')) return;
    this.eventService.delete(id).subscribe({
      next: () => this.loadEvents(),
      error: () => { this.errorMessage = 'Delete failed. Please try again.'; }
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  isFormValid(): boolean {
    return !!this.form.name.trim()
      && !!this.form.date
      && !!this.form.location.trim()
      && !!this.form.category.trim()
      && this.form.capacity > 0
      && this.form.price >= 0;
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      Active: 'success', Upcoming: 'primary', Cancelled: 'danger', Completed: 'secondary'
    };
    return `badge bg-${map[status] || 'secondary'}`;
  }

  private emptyForm(): Omit<AppEvent, 'id'> {
    return { name: '', date: '', location: '', category: '', capacity: 0, price: 0, status: 'Upcoming', organizerId: null, approvalStatus: 'Draft', rejectionReason: null };
  }
}
