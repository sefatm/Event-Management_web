import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppEvent } from 'src/app/models/event.model';
import { AuthService } from 'src/app/services/auth.service';
import { BookingService } from 'src/app/services/booking.service';
import { EventService } from 'src/app/services/event.service';

@Component({
  selector: 'app-event-details',
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  event: AppEvent | null = null;
  loading = true;
  booking = false;
  success = '';
  error = '';
  seats = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    private bookingService: BookingService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'Invalid event.';
      this.loading = false;
      return;
    }
    this.eventService.getById(id).subscribe({
      next: event => { this.event = event; this.loading = false; },
      error: () => { this.error = 'Event details could not be loaded.'; this.loading = false; }
    });
  }

  get total(): number { return (this.event?.price || 0) * this.seats; }
  get canBook(): boolean {
    if (!this.event) return false;
    return ['upcoming', 'active'].includes((this.event.status || '').toLowerCase()) && this.seats > 0 && this.seats <= this.event.capacity;
  }

  bookNow(): void {
    if (!this.event || !this.canBook) return;
    this.router.navigate(['/checkout', this.event.id], { queryParams: { seats: this.seats } });
  }

  back(): void { this.router.navigate(['/events']); }
}
