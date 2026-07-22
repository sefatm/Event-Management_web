import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  form = {
    name: '',
    email: '',
    phone: '',
    role: 'Attendee',
    password: '',
    confirmPassword: ''
  };
  loading = false;
  errorMessage = '';

  readonly roles = ['Attendee', 'Organizer'];

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    if (!this.form.name.trim() || !this.form.email.trim() || !this.form.phone.trim() || !this.form.password) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }
    if (this.form.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters.';
      return;
    }
    if (this.form.password !== this.form.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.auth.register({
      name: this.form.name.trim(),
      email: this.form.email.trim(),
      phone: this.form.phone.trim(),
      role: this.form.role,
      password: this.form.password
    }).subscribe({
      next: user => {
        alert(user.status === 'Pending' ? 'Registration successful. Organizer approval is pending.' : 'Registration successful. Please log in.');
        this.router.navigate(['/login']);
      },
      error: err => {
        this.loading = false;
        this.errorMessage = err?.status === 409
          ? 'This email is already registered.'
          : 'Registration failed. Please try again.';
      }
    });
  }
}
