import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TripService, RegisterRequest } from "../../services/trip.service";

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ FormsModule ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  user: RegisterRequest = {
    username: '',
    password: '',
    firstName: '',
    homeCity: '',
    homeState: '',
    preferredCurrency: '',
    preferredTemperatureUnit: '',
    travelStyle: '',
  };

  message: string = '';
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private tripsService: TripService
  ) {
  }

  register(): void {

    this.message = '';

    const firstName = this.user.firstName.trim();
    const username = this.user.username.trim();
    const password = this.user.password;

    if (!firstName || !username || !password) {
      this.message = 'Please enter first name, username, and password.';
      return;
    }

    if (password.length < 8) {
      this.message = 'Password must be at least 8 characters';
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    const registerRequest: RegisterRequest = {
      ...this.user,
      firstName,
      username,
      password,
      homeCity: this.user.homeCity.trim(),
      homeState: this.user.homeState.trim(),
      travelStyle: this.user.travelStyle.trim()
    };

    this.tripsService.register(registerRequest).subscribe({
      next: (response) => {
        localStorage.setItem('user', JSON.stringify(response));
        this.router.navigate(['/trip']);
      },
      error: () => {
        this.message = 'Unable to create account.';
        this.isLoading = false;
      }
      });
  }

  onInputChange(): void {
    this.message = '';
  }
}
