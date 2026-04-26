import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TripService, Activity } from "../../services/trip.service";

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [ CommonModule],
  templateUrl: './trip-details.component.html',
  styleUrls: ['./trip-details.component.css']
})

export class TripDetailsComponent {

  tripId!: number;
  activities: Activity[] = [];
  message = '';

  constructor(
    private route: ActivatedRoute,
    private tripService: TripService
  ) {}

  ngOnInit(): void {
    this.tripId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadActivities();
  }

  loadActivities(): void {
    this.tripService.getActivitiesByTrip(this.tripId).subscribe({
      next: (data) => {
        this.activities = data;
      }, error: (err) => {
          console.error('Error loading activities', err);
          this.message = 'Could not load activities';
      }
      });
  }
}
