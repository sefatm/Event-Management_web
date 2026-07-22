import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { PagedResult } from 'src/app/models/pagination.model';
import { DashboardApiService, Vendor, VendorFilter } from 'src/app/services/dashboard-api.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-vendors',
  templateUrl: './vendors.component.html',
  styleUrls: ['./vendors.component.css']
})
export class VendorsComponent implements OnInit, OnDestroy {
  vendors: Vendor[] = [];
  paged: PagedResult<Vendor> | null = null;
  loading = false;
  saving = false;
  showForm = false;
  editMode = false;
  editingId: number | null = null;
  errorMessage = '';
  formError = '';
  successMessage = '';

  form: Omit<Vendor, 'id'> = this.emptyForm();
  filter: VendorFilter = { page: 0, size: 8, dir: 'ASC' };
  searchInput = '';
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  serviceOptions = [
    'Audio/Sound System',
    'Food & Catering',
    'Event Decoration',
    'Photography & Video',
    'Stage & Lighting',
    'Floral Arrangement',
    'DJ & Music',
    'Event Security'
  ];

  readonly STATUSES = ['Active', 'Inactive'] as const;
  readonly SORT_OPTIONS = [
    { value: 'id', label: 'Default' },
    { value: 'name', label: 'Name' },
    { value: 'service', label: 'Service' },
    { value: 'rating', label: 'Rating' },
    { value: 'city', label: 'City' },
  ];

  serviceIcons: Record<string, string> = {
    'Audio/Sound System': 'AS',
    'Food & Catering': 'FC',
    'Event Decoration': 'ED',
    'Photography & Video': 'PV',
    'Stage & Lighting': 'SL',
    'Floral Arrangement': 'FA',
    'DJ & Music': 'DJ',
    'Event Security': 'ES',
  };

  constructor(private api: DashboardApiService, private auth: AuthService) {}

  get isAdmin(): boolean {
    return this.auth.currentUser?.role === 'Admin';
  }

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      this.filter = { ...this.filter, search: value || undefined, page: 0 };
      this.loadVendors();
    });
    this.loadVendors();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadVendors(): void {
    this.loading = true;
    this.errorMessage = '';
    this.api.searchVendors(this.filter).subscribe({
      next: paged => {
        this.paged = paged;
        this.vendors = paged.content;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load vendors. Make sure the backend is running.';
      }
    });
  }

  openAdd(): void {
    this.editMode = false;
    this.editingId = null;
    this.form = this.emptyForm();
    this.formError = '';
    this.showForm = true;
  }

  openEdit(vendor: Vendor): void {
    this.editMode = true;
    this.editingId = vendor.id;
    this.form = {
      name: vendor.name,
      service: vendor.service,
      contact: vendor.contact,
      rating: vendor.rating,
      status: vendor.status,
      city: vendor.city,
      events: vendor.events
    };
    this.formError = '';
    this.showForm = true;
  }

  save(): void {
    if (!this.isFormValid()) {
      this.formError = 'Please fill name, service, contact, city, rating and events.';
      return;
    }

    this.saving = true;
    this.formError = '';
    const request$ = this.editMode && this.editingId != null
      ? this.api.updateVendor(this.editingId, this.form)
      : this.api.addVendor(this.form);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.showSuccess(this.editMode ? 'Vendor updated successfully.' : 'Vendor created successfully.');
        this.loadVendors();
      },
      error: () => {
        this.saving = false;
        this.formError = 'Vendor save failed. Please try again.';
      }
    });
  }

  changeStatus(vendor: Vendor, status: string): void {
    this.api.updateVendorStatus(vendor.id, status).subscribe({
      next: updated => {
        const index = this.vendors.findIndex(v => v.id === updated.id);
        if (index !== -1) this.vendors[index] = updated;
        this.showSuccess(`${updated.name} marked as ${status}.`);
      },
      error: () => this.errorMessage = 'Status update failed. Please try again.'
    });
  }

  delete(id: number, name: string): void {
    if (!confirm(`Delete vendor "${name}"? This cannot be undone.`)) return;
    this.api.deleteVendor(id).subscribe({
      next: () => {
        this.showSuccess('Vendor deleted.');
        this.loadVendors();
      },
      error: () => this.errorMessage = 'Delete failed. Please try again.'
    });
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value.trim());
  }

  onCityChange(city: string): void {
    this.filter = { ...this.filter, city: city || undefined, page: 0 };
    this.loadVendors();
  }

  onStatusChange(status: string): void {
    this.filter = { ...this.filter, status: status || undefined, page: 0 };
    this.loadVendors();
  }

  onSortChange(sort: string): void {
    this.filter = { ...this.filter, sort: sort || undefined, page: 0 };
    this.loadVendors();
  }

  toggleDir(): void {
    this.filter = { ...this.filter, dir: this.filter.dir === 'ASC' ? 'DESC' : 'ASC', page: 0 };
    this.loadVendors();
  }

  clearFilters(): void {
    this.searchInput = '';
    this.filter = { page: 0, size: this.filter.size, dir: 'ASC' };
    this.loadVendors();
  }

  onPageSizeChange(size: number): void {
    this.filter = { ...this.filter, size, page: 0 };
    this.loadVendors();
  }

  goToPage(page: number): void {
    if (!this.paged || page < 0 || page >= this.paged.totalPages) return;
    this.filter = { ...this.filter, page };
    this.loadVendors();
  }

  get pageNumbers(): number[] {
    if (!this.paged) return [];
    const start = Math.max(0, this.paged.page - 2);
    const end = Math.min(this.paged.totalPages, start + 5);
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  get cityOptions(): string[] {
    return [...new Set(this.vendors.map(v => v.city).filter(Boolean))].sort();
  }

  get hasActiveFilters(): boolean {
    return !!(this.filter.search || this.filter.city || this.filter.status || this.filter.sort);
  }

  isFormValid(): boolean {
    return !!this.form.name.trim()
      && !!this.form.service.trim()
      && !!this.form.contact.trim()
      && !!this.form.city.trim()
      && this.form.rating >= 0
      && this.form.rating <= 5
      && this.form.events >= 0;
  }

  stars(rating: number): string {
    return '*'.repeat(Math.floor(rating)) + '-'.repeat(5 - Math.floor(rating));
  }

  private showSuccess(message: string): void {
    this.successMessage = message;
    setTimeout(() => this.successMessage = '', 3000);
  }

  private emptyForm(): Omit<Vendor, 'id'> {
    return {
      name: '',
      service: 'Audio/Sound System',
      contact: '',
      rating: 4,
      status: 'Active',
      city: '',
      events: 0
    };
  }
}
