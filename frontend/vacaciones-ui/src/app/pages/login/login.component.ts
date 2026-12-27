import { AccountComponent } from '../account.component';
import { DestinationCarouselComponent } from './destination-carousel.component';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import { TripService, LoginRequest } from "../../services/trip.service";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [AccountComponent, FormsModule, RouterLink, DestinationCarouselComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})

export class LoginComponent implements OnInit {
  showPassword = false;
  rememberUsername = false;

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.user.username = localStorage.getItem('vacaciones.rememberedUsername') ?? '';
    this.rememberUsername = !!this.user.username;
  }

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
      next: () => {
        if (this.rememberUsername) {
          localStorage.setItem('vacaciones.rememberedUsername', username);
        } else {
          localStorage.removeItem('vacaciones.rememberedUsername');
        }
        localStorage.removeItem('user');
        this.router.navigate(['/trips']);
      },
      error: (error) => {
        this.message = error.status === 401 ? 'Invalid username or password.' : 'Unable to sign in. Check your connection and try again.';
        this.isLoading = false;
      }
    });
  }


  onInputChange() {
    this.message = '';
  }

  constructor(private router: Router, private tripService: TripService) {}

}
