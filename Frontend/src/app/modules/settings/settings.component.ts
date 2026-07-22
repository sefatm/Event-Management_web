import { Component, OnInit } from '@angular/core';
import { DashboardApiService, SystemSettings } from 'src/app/services/dashboard-api.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  settings: SystemSettings = this.emptySettings();
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(private api: DashboardApiService) {}

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.loading = true;
    this.errorMessage = '';
    this.api.getSettings().subscribe({
      next: settings => {
        this.settings = settings;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load settings. Make sure the backend is running.';
      }
    });
  }

  save(): void {
    if (!this.isValid()) {
      this.errorMessage = 'Please fill site name, support email, currency and valid numeric values.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.api.updateSettings(this.settings).subscribe({
      next: settings => {
        this.settings = settings;
        this.saving = false;
        this.successMessage = 'Settings saved successfully.';
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Settings save failed. Please try again.';
      }
    });
  }

  isValid(): boolean {
    return !!this.settings.siteName.trim()
      && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.settings.supportEmail)
      && !!this.settings.currency.trim()
      && this.settings.platformFeePercent >= 0
      && this.settings.cancellationWindowHours >= 0;
  }

  private emptySettings(): SystemSettings {
    return {
      siteName: '',
      supportEmail: '',
      supportPhone: '',
      bookingEnabled: true,
      paymentEnabled: true,
      reviewEnabled: true,
      autoConfirmBookings: false,
      currency: 'BDT',
      platformFeePercent: 0,
      cancellationWindowHours: 0
    };
  }
}
