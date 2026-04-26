import { Component } from '@angular/core';
import { CommonModule } from "@angular/common";
import { TripService, Trip } from "../../services/trip.service";

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.css'
})

export class TripsComponent {
  trips: any[] = [];
  message = '';

  constructor(private tripsService: TripService) {
  }

  ngOnInit(): void {
    this.loadTrips();
  }

  loadTrips(): void {
    this.tripsService.getAll().subscribe({
      next: (data) => {
        this.trips = data;
      }, error: (err) => {
        console.error('Error loading trips:', err);
        this.message = 'Could not load trips';
      }
    });
  }
}
