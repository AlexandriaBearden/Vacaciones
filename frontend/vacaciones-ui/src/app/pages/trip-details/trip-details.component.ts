import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TripService, Activity } from "../../services/trip.service";

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [ CommonModule, FormsModule],
  templateUrl: './trip-details.component.html',
  styleUrls: ['./trip-details.component.css']
})

export class TripDetailsComponent {

  tripId!: number;
  activities: Activity[] = [];
  message = '';

  newActivity: Activity = {
    name: '',
    activityDate: '',
    location: '',
    notes: ''
  };

  constructor(
    private route: ActivatedRoute,
    private tripService: TripService
  ) {}

  ngOnInit(): void {
    this.tripId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadActivities();
  }

  addActivity(): void {

    this.message = '';

    if (
      !this.newActivity.name.trim() ||
      !this.newActivity.location.trim() ||
      !this.newActivity.activityDate
    ) {
      this.message = 'Please complete all required fields.';
      return;
    }

    this.tripService.createActivity(this.tripId, this.newActivity).subscribe({
      next: (createdActivity) => {
        this.activities = [...this.activities, createdActivity];

        this.newActivity = {
          name: '',
          activityDate: '',
          location: '',
          notes: ''
        };

        this.message = 'Activity saved successfully!';
      }, error: (err) => {
        console.error('Error creating activity:', err);
        this.message = 'Activity could not be saved.'
      }
    });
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
