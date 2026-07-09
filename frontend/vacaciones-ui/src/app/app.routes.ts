import { Routes } from '@angular/router';
import { LandingComponent } from "./pages/landing/landing.component";
import { LoginComponent } from "./pages/login/login.component";
import { TripsComponent } from "./pages/trips/trips.component";
import { TripDetailsComponent } from "./pages/trip-details/trip-details.component";
import { RegisterComponent } from "./pages/register/register.component";

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'trips', component: TripsComponent },
  { path: 'trips/:id', component: TripDetailsComponent },
  { path: 'register', component: RegisterComponent }
];
