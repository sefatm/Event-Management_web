import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UsersComponent } from './modules/users/users.component';
import { EventsComponent } from './modules/events/events.component';
import { VendorsComponent } from './modules/vendors/vendors.component';
import { BookingsComponent } from './modules/bookings/bookings.component';
import { PaymentsComponent } from './modules/payments/payments.component';
import { ReviewsComponent } from './modules/reviews/reviews.component';
import { SettingsComponent } from './modules/settings/settings.component';
import { ProfileComponent } from './modules/profile/profile.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { AuthGuard } from './guards/auth.guard';
import { GuestGuard } from './guards/guest.guard';
import { SmartOperationsComponent } from './modules/smart-operations/smart-operations.component';
import { RoleGuard } from './guards/role.guard';
import { AdvancedHubComponent } from './modules/advanced-hub/advanced-hub.component';
import { EventDetailsComponent } from './modules/event-details/event-details.component';
import { CheckoutComponent } from './modules/checkout/checkout.component';
import { PaymentSuccessComponent } from './modules/payment-success/payment-success.component';
import { MyTicketsComponent } from './modules/my-tickets/my-tickets.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [GuestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [GuestGuard] },
  { path: 'forgot-password', component: ForgotPasswordComponent, canActivate: [GuestGuard] },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersComponent, canActivate: [RoleGuard], data: { roles: ['Admin'] } },
      { path: 'events', component: EventsComponent },
      { path: 'events/:id', component: EventDetailsComponent },
      { path: 'checkout/:id', component: CheckoutComponent, canActivate: [RoleGuard], data: { roles: ['Attendee'] } },
      { path: 'payment-success', component: PaymentSuccessComponent, canActivate: [RoleGuard], data: { roles: ['Attendee'] } },
      { path: 'my-tickets', component: MyTicketsComponent, canActivate: [RoleGuard], data: { roles: ['Attendee'] } },
      { path: 'vendors', component: VendorsComponent, canActivate: [RoleGuard], data: { roles: ['Admin', 'Organizer'] } },
      { path: 'bookings', component: BookingsComponent },
      { path: 'payments', component: PaymentsComponent, canActivate: [RoleGuard], data: { roles: ['Admin', 'Organizer'] } },
      { path: 'reviews', component: ReviewsComponent },
      { path: 'settings', component: SettingsComponent, canActivate: [RoleGuard], data: { roles: ['Admin'] } },
      { path: 'profile', component: ProfileComponent },
      { path: 'advanced', component: AdvancedHubComponent, canActivate: [RoleGuard], data: { roles: ['Admin', 'Organizer'] } },
      { path: 'operations/:module', component: SmartOperationsComponent, canActivate: [RoleGuard], data: { roles: ['Admin', 'Organizer'] } },
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
