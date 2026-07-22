// src/app/modules/users/users.component.ts
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { PagedResult } from 'src/app/models/pagination.model';
import { User, UserFilter, UserService } from 'src/app/services/user.service';

type UserFormData = Omit<User, 'id' | 'joinDate'>;

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit, OnDestroy {

  // ── Data ──────────────────────────────────────────────────────────────────
  users: User[] = [];
  paged: PagedResult<User> | null = null;

  // ── UI state ──────────────────────────────────────────────────────────────
  loading      = false;
  saving       = false;
  showForm     = false;
  editMode     = false;
  editingId: number | null = null;
  errorMessage = '';
  formError    = '';
  successMessage = '';

  // ── Form ──────────────────────────────────────────────────────────────────
  form: UserFormData & { joinDate?: string } = this.emptyForm();

  // ── Filter / pagination ───────────────────────────────────────────────────
  filter: UserFilter = { page: 0, size: 10, dir: 'ASC' };
  searchInput = '';
  private searchSubject = new Subject<string>();
  private destroy$      = new Subject<void>();

  readonly ROLES    = ['Admin', 'Organizer', 'Attendee'] as const;
  readonly STATUSES = ['Active', 'Inactive', 'Banned']   as const;
  readonly SORT_OPTIONS = [
    { value: 'id',        label: 'Default'   },
    { value: 'name',      label: 'Name'      },
    { value: 'email',     label: 'Email'     },
    { value: 'join_date', label: 'Join Date' },
  ];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(v => {
      this.filter = { ...this.filter, search: v || undefined, page: 0 };
      this.loadUsers();
    });
    this.loadUsers();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  // ── Load ──────────────────────────────────────────────────────────────────

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.userService.search(this.filter).subscribe({
      next: paged => { this.paged = paged; this.users = paged.content; this.loading = false; },
      error: () => { this.loading = false; this.errorMessage = 'Could not load users. Make sure the backend is running.'; }
    });
  }

  // ── Filter / search handlers ──────────────────────────────────────────────

  onSearchChange(v: string): void   { this.searchSubject.next(v.trim()); }
  onRoleChange(role: string): void  { this.filter = { ...this.filter, role:   role   || undefined, page: 0 }; this.loadUsers(); }
  onStatusChange(s: string): void   { this.filter = { ...this.filter, status: s      || undefined, page: 0 }; this.loadUsers(); }
  onSortChange(sort: string): void  { this.filter = { ...this.filter, sort:   sort   || undefined, page: 0 }; this.loadUsers(); }
  toggleDir(): void { this.filter = { ...this.filter, dir: this.filter.dir === 'ASC' ? 'DESC' : 'ASC', page: 0 }; this.loadUsers(); }
  onPageSizeChange(size: number): void { this.filter = { ...this.filter, size, page: 0 }; this.loadUsers(); }

  clearFilters(): void {
    this.searchInput = '';
    this.filter = { page: 0, size: this.filter.size, dir: 'ASC' };
    this.loadUsers();
  }

  get hasActiveFilters(): boolean {
    return !!(this.filter.search || this.filter.role || this.filter.status || this.filter.sort);
  }

  // ── Pagination ────────────────────────────────────────────────────────────

  goToPage(page: number): void {
    if (!this.paged || page < 0 || page >= this.paged.totalPages) return;
    this.filter = { ...this.filter, page };
    this.loadUsers();
  }

  get pageNumbers(): number[] {
    if (!this.paged) return [];
    const start = Math.max(0, this.paged.page - 2);
    const end   = Math.min(this.paged.totalPages, start + 5);
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  // ── Form: Add ─────────────────────────────────────────────────────────────

  openAdd(): void {
    this.editMode  = false;
    this.editingId = null;
    this.form      = this.emptyForm();
    this.formError = '';
    this.showForm  = true;
  }

  // ── Form: Edit ────────────────────────────────────────────────────────────

  openEdit(user: User): void {
    this.editMode  = true;
    this.editingId = user.id;
    // Pre-fill form with existing values (joinDate shown read-only)
    this.form = {
      name:     user.name,
      email:    user.email,
      phone:    user.phone,
      role:     user.role,
      status:   user.status,
      joinDate: user.joinDate   // read-only display only
    };
    this.formError = '';
    this.showForm  = true;
  }

  // ── Save (create or update) ───────────────────────────────────────────────

  save(): void {
    if (!this.isFormValid()) {
      this.formError = 'Please provide name, valid email, phone, role and status.';
      return;
    }

    this.saving    = true;
    this.formError = '';

    const payload = {
      name:   this.form.name.trim(),
      email:  this.form.email.trim(),
      phone:  this.form.phone.trim(),
      role:   this.form.role,
      status: this.form.status,
    };

    const request$ = this.editMode && this.editingId != null
      ? this.userService.update(this.editingId, payload)
      : this.userService.add({ ...payload, joinDate: new Date().toISOString().split('T')[0] });

    request$.subscribe({
      next: () => {
        this.saving   = false;
        this.showForm = false;
        this.showSuccess(this.editMode ? 'User updated successfully.' : 'User created successfully.');
        this.loadUsers();
      },
      error: (err) => {
        this.saving    = false;
        // 409 = duplicate email
        this.formError = err?.status === 409
          ? 'This email is already in use by another user.'
          : 'Save failed. Please try again.';
      }
    });
  }

  // ── Quick status change (from table row) ─────────────────────────────────

  changeStatus(user: User, status: User['status']): void {
    this.userService.updateStatus(user.id, status).subscribe({
      next: updated => {
        const idx = this.users.findIndex(u => u.id === updated.id);
        if (idx !== -1) this.users[idx] = updated;
        this.showSuccess(`${updated.name} marked as ${status}.`);
      },
      error: () => { this.errorMessage = 'Status update failed.'; }
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  delete(id: number, name: string): void {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    this.userService.delete(id).subscribe({
      next: () => { this.showSuccess('User deleted.'); this.loadUsers(); },
      error: () => { this.errorMessage = 'Delete failed. Please try again.'; }
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  isFormValid(): boolean {
    return !!this.form.name?.trim()
      && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email ?? '')
      && !!this.form.phone?.trim()
      && !!this.form.role
      && !!this.form.status;
  }

  private showSuccess(msg: string): void {
    this.successMessage = msg;
    setTimeout(() => { this.successMessage = ''; }, 3000);
  }

  badgeClass(status: string): string {
    const map: Record<string, string> = {
      Active:   'badge bg-success',
      Inactive: 'badge bg-warning text-dark',
      Banned:   'badge bg-danger',
    };
    return map[status] ?? 'badge bg-secondary';
  }

  roleBadge(role: string): string {
    const map: Record<string, string> = { Admin: 'danger', Organizer: 'primary', Attendee: 'info' };
    return `badge bg-${map[role] || 'secondary'}`;
  }

  private emptyForm(): UserFormData & { joinDate?: string } {
    return { name: '', email: '', phone: '', role: 'Attendee', status: 'Active' };
  }
}
