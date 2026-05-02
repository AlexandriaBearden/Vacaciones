import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TripService, LoginRequest } from "../../services/trip.service";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  user: LoginRequest = {
    username: '',
    password: ''
  };

  message: string = '';

  login(): void {

    if (!this.user.username || !this.user.password) {
      this.message = 'Please enter username and password';
      return;
    }

    this.tripService.login(this.user).subscribe({
      next: (response) => {
        localStorage.setItem('user', JSON.stringify(response));
        this.router.navigate(['/trips']);
      }, error: () => {
        this.message = 'Invalid username or password.';
      }
    });
  }

  register(): void {
    if (!this.user.username || !this.user.password) {
      this.message = 'Please enter username and password';
      return;
    }

    this.tripService.register(this.user).subscribe({
      next: (response) => {
        localStorage.setItem('user', JSON.stringify(response));
        this.router.navigate(['/trips']);
      }, error: () => {
        this.message = 'Username already exists.';
      }
    });
  }

  onInputChange() {
    this.message = '';
  }

  constructor(private router: Router, private tripService: TripService) {}

}
