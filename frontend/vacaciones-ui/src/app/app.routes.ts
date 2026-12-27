import { requireUser } from './services/session';
import { Routes } from '@angular/router';
import { LoginComponent } from "./pages/login/login.component";
import { TripsComponent } from "./pages/trips/trips.component";
const loadDetails = () => import('./pages/trip-details/trip-details.component').then(m => m.TripDetailsComponent);
import { RegisterComponent } from "./pages/register/register.component";

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent) },
  { path: 'login', component: LoginComponent },
  { path: 'trips', resolve: { user: requireUser }, component: TripsComponent },
  { path: 'trips/:id', resolve: { user: requireUser }, loadComponent: loadDetails },
  { path: 'demo/trips/:id', data: { demo: true }, loadComponent: loadDetails },
  { path: 'register', component: RegisterComponent }
];
