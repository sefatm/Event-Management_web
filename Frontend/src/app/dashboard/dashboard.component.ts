import { Component, OnDestroy, OnInit } from '@angular/core';
import Chart from 'chart.js/auto';
import { forkJoin } from 'rxjs';
import { Booking, BookingService } from '../services/booking.service';
import { DashboardApiService } from '../services/dashboard-api.service';
import { AppEvent } from '../models/event.model';
import { EventService } from '../services/event.service';
import { AuthService } from '../services/auth.service';
import { LanguageService } from '../services/language.service';

interface StatCard {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  change: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  cards: StatCard[] = [];
  recentBookings: Booking[] = [];
  upcomingEvents: AppEvent[] = [];
  loading = true;
  errorMessage = '';

  private bookingChart?: Chart;
  private categoryChart?: Chart;

  constructor(
    private eventService: EventService,
    private bookingService: BookingService,
    private dashboardApi: DashboardApiService,
    private auth: AuthService,
    public language: LanguageService
  ) {}

  get role(): string { return this.auth.currentUser?.role || 'Attendee'; }
  get roleLabel(): string { const map: Record<string,string> = { Admin: 'অ্যাডমিন', Organizer: 'আয়োজক', Attendee: 'অংশগ্রহণকারী' }; return this.language.isBangla ? (map[this.role] || this.role) : this.role; }
  get roleDescription(): string { const en: Record<string,string> = { Admin: 'Full access to users, finance, settings and every operation module.', Organizer: 'Manage events, vendors, bookings, finance and smart operations.', Attendee: 'Browse events, manage bookings, reviews and your profile.' }; const bn: Record<string,string> = { Admin: 'ব্যবহারকারী, অর্থ, সেটিংস ও সব অপারেশন মডিউলে পূর্ণ প্রবেশাধিকার।', Organizer: 'ইভেন্ট, ভেন্ডর, বুকিং, অর্থ ও স্মার্ট অপারেশন পরিচালনা করুন।', Attendee: 'ইভেন্ট দেখুন এবং বুকিং, রিভিউ ও প্রোফাইল পরিচালনা করুন।' }; return this.language.isBangla ? (bn[this.role] || bn['Attendee']) : (en[this.role] || en['Attendee']); }
  t(en:string,bn:string):string { return this.language.text(en,bn); }

  ngOnInit(): void {
    this.loadDashboard();
    this.language.language$.subscribe(() => { if (!this.loading && this.cards.length) this.applyTranslatedCards(); });
  }

  ngOnDestroy(): void {
    this.bookingChart?.destroy();
    this.categoryChart?.destroy();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      stats: this.dashboardApi.getStats(),
      events: this.eventService.getAll(),
      bookings: this.bookingService.getAll()
    }).subscribe({
      next: ({ stats, events, bookings }) => {
        this.cards = this.role === 'Attendee' ? [
          { title: this.t('Available Events','উপলভ্য ইভেন্ট'), value: stats.totalUsers, icon: 'Events', color: 'linear-gradient(135deg,#4f46e5,#7c3aed)', change: '' },
          { title: this.t('My Bookings','আমার বুকিং'), value: stats.totalEvents, icon: 'Book', color: 'linear-gradient(135deg,#0ea5e9,#0284c7)', change: '' },
          { title: this.t('Confirmed','নিশ্চিত'), value: stats.bookings, icon: 'Ticket', color: 'linear-gradient(135deg,#f59e0b,#d97706)', change: '' },
          { title: this.t('Unread Notifications','অপঠিত নোটিফিকেশন'), value: stats.revenue, icon: 'Bell', color: 'linear-gradient(135deg,#10b981,#059669)', change: '' },
        ] : [
          { title: this.t('Total Users','মোট ব্যবহারকারী'), value: stats.totalUsers, icon: 'Users', color: 'linear-gradient(135deg,#4f46e5,#7c3aed)', change: '+12%' },
          { title: this.t('Total Events','মোট ইভেন্ট'), value: stats.totalEvents, icon: 'Events', color: 'linear-gradient(135deg,#0ea5e9,#0284c7)', change: '+8%' },
          { title: this.t('Bookings','বুকিং'), value: stats.bookings, icon: 'Book', color: 'linear-gradient(135deg,#f59e0b,#d97706)', change: '+23%' },
          { title: this.t('Revenue','আয়'), value: 'BDT ' + stats.revenue.toLocaleString(), icon: 'BDT', color: 'linear-gradient(135deg,#10b981,#059669)', change: '+18%' },
        ];

        this.recentBookings = bookings.slice(0, 6);
        this.upcomingEvents = events.filter(event => event.status === 'Upcoming').slice(0, 4);
        this.loading = false;
        setTimeout(() => this.renderCharts(events, bookings), 0);
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Backend data load failed. Please start the Spring Boot API on port 8080.';
      }
    });
  }


  private applyTranslatedCards(): void {
    const keys = this.role === 'Attendee' ? [['Available Events','উপলভ্য ইভেন্ট'],['My Bookings','আমার বুকিং'],['Confirmed','নিশ্চিত'],['Unread Notifications','অপঠিত নোটিফিকেশন']] : [['Total Users','মোট ব্যবহারকারী'],['Total Events','মোট ইভেন্ট'],['Bookings','বুকিং'],['Revenue','আয়']];
    this.cards = this.cards.map((card, index) => ({ ...card, title: this.t(keys[index][0], keys[index][1]) }));
  }

  getMonth(date: string): string {
    if (!date) return '';
    const month = date.substring(5, 7);
    const months: Record<string, string> = {
      '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
      '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug',
      '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
    };
    return months[month] || '';
  }

  getDay(date: string): string {
    return date?.substring(8, 10) || '';
  }

  renderCharts(events: AppEvent[], bookings: Booking[]): void {
    this.bookingChart?.destroy();
    this.categoryChart?.destroy();

    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthData = Array(12).fill(0) as number[];
    bookings.forEach(booking => {
      const monthIndex = Number(booking.date.substring(5, 7)) - 1;
      if (monthIndex >= 0 && monthIndex < 12) monthData[monthIndex] += 1;
    });

    const canvas1 = document.getElementById('bookingChart') as HTMLCanvasElement | null;
    if (canvas1) {
      this.bookingChart = new Chart(canvas1, {
        type: 'bar',
        data: {
          labels: monthLabels,
          datasets: [{
            label: 'Bookings',
            data: monthData,
            backgroundColor: 'rgba(79,70,229,0.75)',
            borderRadius: 6,
            borderSkipped: false,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 }, precision: 0 } },
            x: { grid: { display: false }, ticks: { font: { size: 11 } } }
          }
        }
      });
    }

    const categoryCounts = events.reduce<Record<string, number>>((acc, event) => {
      acc[event.category] = (acc[event.category] || 0) + 1;
      return acc;
    }, {});

    const canvas2 = document.getElementById('categoryChart') as HTMLCanvasElement | null;
    if (canvas2) {
      this.categoryChart = new Chart(canvas2, {
        type: 'doughnut',
        data: {
          labels: Object.keys(categoryCounts),
          datasets: [{
            data: Object.values(categoryCounts),
            backgroundColor: ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
            borderWidth: 0,
          }]
        },
        options: {
          responsive: true,
          cutout: '65%',
          plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 14 } } }
        }
      });
    }
  }

  statusClass(status: string): string {
    const map: Record<string, string> = { Confirmed: 'success', Pending: 'warning', Cancelled: 'danger' };
    return `badge bg-${map[status] || 'secondary'}`;
  }

  eventStatusClass(status: string): string {
    const map: Record<string, string> = { Active: 'success', Upcoming: 'primary', Completed: 'secondary', Cancelled: 'danger' };
    return `badge bg-${map[status] || 'secondary'}`;
  }
}
