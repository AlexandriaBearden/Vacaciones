import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import { TripService, LoginRequest } from "../../services/trip.service";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})

export class LoginComponent {
  user: LoginRequest = {
    username: '',
    password: ''
  };

  message: string = '';
  isLoading: boolean = false;

  login(): void {

    this.message = '';

    const username = this.user.username.trim();
    const password = this.user.password;

    if (!username || !password) {
      this.message = 'Please enter username and password';
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    this.tripService.login({
      username,
      password}).subscribe({
      next: (response) => {
        localStorage.setItem('user', JSON.stringify(response));
        this.router.navigate(['/trips']);
      },
      error: () => {
        this.message = 'Invalid username or password.';
        this.isLoading = false;
      }
    });
  }


  onInputChange() {
    this.message = '';
  }

  constructor(private router: Router, private tripService: TripService) {}

}
