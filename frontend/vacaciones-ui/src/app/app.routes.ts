import { Routes } from '@angular/router';
import { TripsComponent } from "./pages/trips/trips.component";
import { TripDetailsComponent } from "./pages/trip-details/trip-details.component";

export const routes: Routes = [
  { path: '', component: TripsComponent },
  { path: 'trips/:id', component: TripDetailsComponent }
];
