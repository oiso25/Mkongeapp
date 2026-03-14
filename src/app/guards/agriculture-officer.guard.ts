import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AgricultureOfficerGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const user = this.authService.getCurrentUserValue();
    if (user && (user.role === 'agriculture_officer' || user.role === 'admin')) {
      return true;
    } else {
      this.router.navigate(['/login']);
      return false;
    }
  }
}
