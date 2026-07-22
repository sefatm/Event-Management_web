import { Component, Input } from '@angular/core';

type IconName =
  | 'bolt'
  | 'dashboard'
  | 'users'
  | 'user'
  | 'user-plus'
  | 'vendors'
  | 'events'
  | 'bookings'
  | 'payments'
  | 'reviews'
  | 'settings'
  | 'bell'
  | 'plus'
  | 'save'
  | 'edit'
  | 'map'
  | 'phone'
  | 'trash'
  | 'search'
  | 'close'
  | 'sort-up'
  | 'sort-down'
  | 'eye'
  | 'check';

@Component({
  selector: 'app-icon',
  templateUrl: './app-icon.component.html',
  styleUrls: ['./app-icon.component.css']
})
export class AppIconComponent {
  @Input() name: IconName = 'dashboard';
  @Input() size = 18;
}
