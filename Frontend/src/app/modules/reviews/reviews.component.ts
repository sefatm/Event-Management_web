import { Component, OnInit } from '@angular/core';
import { DashboardApiService, Review } from 'src/app/services/dashboard-api.service';

@Component({
  selector: 'app-reviews',
  templateUrl: './reviews.component.html',
  styleUrls: ['./reviews.component.css']
})
export class ReviewsComponent implements OnInit {
  reviews: Review[] = [];
  loading = false;
  errorMessage = '';

  constructor(private api: DashboardApiService) {}

  ngOnInit(): void {
    this.loading = true;
    this.api.getReviews().subscribe({
      next: reviews => {
        this.reviews = reviews;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load reviews. Make sure the backend is running.';
      }
    });
  }

  get avgRating(): string {
    if (this.reviews.length === 0) return '0.0';
    return (this.reviews.reduce((sum, review) => sum + review.rating, 0) / this.reviews.length).toFixed(1);
  }

  stars(rating: number): string {
    return '*'.repeat(rating) + '-'.repeat(5 - rating);
  }
}
