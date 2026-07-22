import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const allowed = (route.data?.['roles'] || []) as string[];
    const role = this.auth.currentUser?.role || '';
    return !allowed.length || allowed.includes(role)
      ? true
      : this.router.createUrlTree(['/dashboard']);
  }
}
