import { Component } from '@angular/core';
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { TripService, Trip } from "../../services/trip.service";

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.css'
})

export class TripsComponent {
  trips: any[] = [];

  newTrip: Trip = {
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    notes: ''
  };

  message = '';

  constructor(private tripsService: TripService) {
  }

  ngOnInit(): void {
    this.loadTrips();
  }

  addTrip(): void {

    this.message = '';

    this.tripsService.createTrip(this.newTrip).subscribe({
      next: (createdTrip) => {
        this.trips = [...this.trips, createdTrip];

        this.newTrip = {
          title: '',
          destination: '',
          startDate: '',
          endDate: '',
          notes: ''
        };

        this.message = 'Trip saved successfully!';
      }, error: (err) => {
        console.error('Error creating trip:', err);
        this.message = 'Trip could not be saved.';
      }
    });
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
