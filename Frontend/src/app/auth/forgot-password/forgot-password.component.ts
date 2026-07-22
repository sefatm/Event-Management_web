import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  email = '';
  otp = '';
  newPassword = '';
  confirmPassword = '';
  otpSent = false;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(private auth: AuthService, private router: Router) {}

  sendOtp(): void {
    if (!this.email.trim()) {
      this.errorMessage = 'Please enter your email.';
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.auth.forgotPassword(this.email.trim()).subscribe({
      next: () => {
        this.loading = false;
        this.otpSent = true;
        this.successMessage = 'OTP sent. Check your email.';
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not send OTP for this email.';
      }
    });
  }

  resetPassword(): void {
    if (!this.otp.trim() || !this.newPassword) {
      this.errorMessage = 'Please enter OTP and new password.';
      return;
    }
    if (this.newPassword.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.auth.resetPassword(this.email.trim(), this.otp.trim(), this.newPassword).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Password reset successful. You can login now.';
        setTimeout(() => this.router.navigate(['/login']), 900);
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Invalid or expired OTP.';
      }
    });
  }
}
