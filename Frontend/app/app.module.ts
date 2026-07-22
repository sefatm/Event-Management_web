import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { HeaderComponent } from './layout/header/header.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { FooterComponent } from './layout/footer/footer.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { UsersComponent } from './modules/users/users.component';
import { EventsComponent } from './modules/events/events.component';
import { VendorsComponent } from './modules/vendors/vendors.component';
import { BookingsComponent } from './modules/bookings/bookings.component';
import { PaymentsComponent } from './modules/payments/payments.component';
import { ReviewsComponent } from './modules/reviews/reviews.component';
import { SettingsComponent } from './modules/settings/settings.component';
import { MonthNamePipe } from './pipes/month-name.pipe';
import { AppIconComponent } from './shared/app-icon/app-icon.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { ProfileComponent } from './modules/profile/profile.component';
import { SmartOperationsComponent } from './modules/smart-operations/smart-operations.component';
import { AdvancedHubComponent } from './modules/advanced-hub/advanced-hub.component';
import { AuthInterceptor } from './core/auth.interceptor';
import { EventDetailsComponent } from './modules/event-details/event-details.component';
import { CheckoutComponent } from './modules/checkout/checkout.component';
import { PaymentSuccessComponent } from './modules/payment-success/payment-success.component';
import { MyTicketsComponent } from './modules/my-tickets/my-tickets.component';

@NgModule({
  declarations: [
    AppComponent, 
    SidebarComponent, 
    HeaderComponent,
    DashboardComponent, 
    FooterComponent, 
    MainLayoutComponent,
    UsersComponent, 
    EventsComponent, 
    VendorsComponent,
    BookingsComponent, 
    PaymentsComponent, 
    ReviewsComponent,
    SettingsComponent,
    MonthNamePipe,
    AppIconComponent,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    ProfileComponent,
    SmartOperationsComponent,
    AdvancedHubComponent,
    EventDetailsComponent,
    CheckoutComponent,
    PaymentSuccessComponent,
    MyTicketsComponent,
  ],
  imports: [
    BrowserModule, 
    CommonModule, 
    HttpClientModule,
    AppRoutingModule,
    FormsModule, 
    ReactiveFormsModule,
  ],
  providers: [DatePipe, { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
  bootstrap: [AppComponent]
})
export class AppModule { }
