import {Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import { TripService, Trip, Activity, Booking, WeatherSummary } from "../../services/trip.service";
import { ViewChild, ElementRef } from "@angular/core";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [ CommonModule, FormsModule, RouterModule],
  templateUrl: './trip-details.component.html',
  styleUrls: ['./trip-details.component.css']
})

export class TripDetailsComponent implements OnInit {

  trip?: Trip;
  tripId!: number;
  activities: Activity[] = [];
  bookings: Booking[] = [];
  weather: WeatherSummary | null  = null;
  weatherMessage = '';

  bookingTypeOptions: string[] = [
    'Hotel',
    'Flight',
    'Train',
    'Rental Car',
    'Excursion',
    'Restaurant'
  ];

  message = '';
  isEditingActivity = false;
  editingActivityId?: number;
  isEditingBooking = false;
  editingBookingId?: number;
  showActivityForm = false;
  showBookingForm = false;

  @ViewChild('activityFormRef') activityFormElement?: ElementRef;
  @ViewChild('bookingFormRef') bookingFormElement?: ElementRef;

  newActivity: Activity = {
    name: '',
    activityDate: '',
    location: '',
    notes: ''
  };

  newBooking: Booking = {
    type: 'Hotel',
    provider: '',
    bookingDate: '',
    confirmationNumber: '',
    cost: undefined,
    notes: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tripService: TripService,
    private sanitizer: DomSanitizer
  ) {
  }

  get destinationMapUrl(): SafeResourceUrl {
    const destination = this.trip?.destination || 'travel destination';
    const url = `https://www.google.com/maps?q=${encodeURIComponent(destination)}&output=embed`;

    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  get seasonInsight(): string {
    if (!this.trip?.startDate) {
      return 'Travel information unavailable';
    }

    const month = new Date(`${this.trip.startDate}T00:00:00`).getMonth();

    if (month >= 2 && month <= 4) {
      return 'Spring travel season';
    }

    if (month >= 5 && month <= 7) {
      return 'Summer travel season';
    }

    if (month >= 8 && month <= 10) {
      return 'Fall travel season';
    }

    return 'Winter travel season';
  }

  get destinationSnapshot(): string {
    const destination = this.trip?.destination?.toLowerCase() ?? '';

    if (destination.includes('san diego')) {
      return 'Warm coastal weather, beach season, and increased tourist activity are common this time of year.';
    }

    if (destination.includes('new york')) {
      return 'Expect busy attractions, walkable neighborhoods, and seasonal weather changes.';
    }

    if (destination.includes('paris')) {
      return 'Popular tourist season with long days, outdoor cafes, and higher visitor traffic.';
    }

    if (destination.includes('tokyo')) {
      return 'Urban exploration, public transit access, and seasonal events may influence your plans.';
    }

    return 'Research local weather, seasonal conditions, and transportation options before departure.';
  }

  get packingSuggestion(): string {
    if (!this.trip?.startDate) {
      return 'Review local weather before leaving'
    }

    const month = new Date(`${this.trip.startDate}T00:00:00`).getMonth();


    if (month >= 5 && month <= 7) {
      return 'Pack light clothing, sunscreen, and comfortable walking shoes.';
    }

    if (month >= 8 && month <= 10) {
      return 'Bring layers for changing temperatures.';
    }

    if (month >= 11 && month <= 1) {
      return 'Pack warm clothing and check weather forecasts before departure.';
    }

    return 'Bring a light jacket and prepare for fluctuating weather conditions.';

  }

  get temperatureUnit(): 'F' | 'C' {
    return (JSON.parse(localStorage.getItem('user') || '{}')?.preferredTemperatureUnit === 'C') ? 'C' : 'F';
  }

  loadWeather(): void {
    if (!this.trip?.destination) return;

    this.weatherMessage = '';

    this.tripService.getWeatherForDestination(this.trip.destination, this.temperatureUnit).subscribe({
      next: (data) => {
        this.weather = data;
      },
      error: (err) => {
        console.error('Error loading weather', err);
        this.weatherMessage = 'Weather information is currently unavailable.';
      }
    });
  }

  get weatherIcon(): string {
    if (!this.weather) return '🌤️';

    switch (this.weather.weatherCode) {
      case 0:
        return '☀️';

      case 1:
        return '🌤️';

      case 2:
        return '⛅';

      case 3:
        return '☁️';

      case 45:
      case 48:
        return '🌫️';

      case 51:
      case 53:
      case 55:
        return '🌦️';

      case 61:
      case 63:
      case 65:
      case 80:
      case 81:
      case 82:
        return '🌧️';

      case 71:
      case 73:
      case 75:
        return '❄️';

      case 95:
        return '⛈️';

      default:
        return '🌤️';
    }
  }

  scrollToActivityForm(): void {
    setTimeout(() => {
      this.activityFormElement?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  }

  scrollToBookingForm(): void {
    setTimeout(() => {
      this.bookingFormElement?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.tripId = Number(params.get('id'));
      this.loadTrip();
      this.loadActivities();
      this.loadBookings();
    });
  }



  loadTrip(): void {
    this.tripService.getTripById(this.tripId).subscribe({
      next: (data) => {
        this.trip = data;
        this.loadWeather();
      }, error: (err) => {
        console.error('Error loading trip:', err)
        this.message = 'Could not load trip.'
      }
    });
  }

  private isDateWithinTrip(dateValue: string): boolean {
    if (!this.trip || !dateValue) return false;

    const selected = new Date(dateValue);
    const start = new Date(this.trip.startDate);
    const end = new Date(this.trip.endDate);

    selected.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    return selected >= start && selected <= end;
  }

  startCreateActivity(): void {
    this.resetActivityForm();
    this.showActivityForm = true;
    this.message = '';
    this.scrollToActivityForm();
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

    if (!this.isDateWithinTrip(this.newActivity.activityDate)) {
      this.message = 'Activity date must fall within dates of trip.';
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

        this.scrollToActivityForm();

        this.message = 'Activity saved successfully!';
      }, error: (err) => {
        console.error('Error creating activity:', err);
        this.message = 'Activity could not be saved.'
      }
    });
  }

  editActivity(activity: Activity): void {
    this.newActivity = {
      name: activity.name,
      activityDate: activity.activityDate,
      location: activity.location,
      notes: activity.notes ?? ''
    };

    this.isEditingActivity = true;
    this.editingActivityId = activity.id;
    this.scrollToActivityForm();
    this.message = '';
    this.showActivityForm = true;
  }

  updateActivity(): void {

    this.message = '';

    if (!this.editingActivityId) return;

    if (
      !this.newActivity.name.trim() ||
      !this.newActivity.location.trim() ||
      !this.newActivity.activityDate
    ) {
      this.message = 'Please complete all fields.'
      return;
    }

    if (!this.isDateWithinTrip(this.newActivity.activityDate)) {
      this.message = 'Activity date must fall within dates of trip.';
      return;
    }

    this.tripService.updateActivity(this.editingActivityId, this.newActivity).subscribe({
      next: (updatedActivity) => {
        this.activities = this.activities.map(activity =>
          activity.id === this.editingActivityId ? updatedActivity : activity
        );

        this.resetActivityForm();
        this.message = 'Activity updated successfully!';
      }, error: (err) => {
        console.error('Error updating activity:', err);
        this.message = 'Activity could not be updated.';
      }
    });
  }

  deleteActivity(id?: number): void {
    if (!id) return;

    const confirmed = window.confirm('Are you sure you want to delete this activity?');
    if (!confirmed) return;

    this.tripService.deleteActivity(id).subscribe({
      next: () => {
        this.activities = this.activities.filter(activity => activity.id !== id);
        this.message = 'Activity deleted successfully!';
      }, error: (err) => {
        console.error('Error deleting activity:', err);
        this.message = 'Activity could not be deleted.';
      }
    });
  }

  resetActivityForm(): void {
    this.newActivity = {
      name: '',
      activityDate: '',
      location: '',
      notes: ''
    };

    this.isEditingActivity = false;
    this.editingActivityId = undefined;
    this.showActivityForm = false;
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

  loadBookings(): void {
    this.tripService.getBookingsByTrip(this.tripId).subscribe({
      next: (data) => {
        this.bookings = data;
      }, error: (err) => {
        console.error('Error loading bookings:', err);
        this.message = 'Could not load bookings';
      }
    })
  }

  startCreateBooking(): void {
    this.resetBookingForm();
    this.showBookingForm = true;
    this.message = '';
    this.scrollToBookingForm();
  }

  addBooking(): void {
    this.message = '';

    if (
      !this.newBooking.type.trim() ||
      !this.newBooking.provider.trim() ||
      !this.newBooking.bookingDate
    ) {
      this.message = 'Please complete all required fields.';
      return;
    }

    if (!this.isDateWithinTrip(this.newBooking.bookingDate)) {
      this.message = 'Booking date must fall within dates of trip.';
      return;
    }

    this.tripService.createBooking(this.tripId, this.newBooking).subscribe({
      next: (createdBooking) => {
        this.bookings = [...this.bookings, createdBooking];

        this.newBooking = {
          type: 'Hotel',
          provider: '',
          bookingDate: '',
          confirmationNumber: '',
          cost: undefined,
          notes: ''
        };

        this.scrollToBookingForm();

        this.message = 'Booking saved successfully!';
      }, error: (err) => {
        console.error('Error creating booking:', err);
        this.message = 'Booking could not be saved.'
      }
    });
  }

  editBooking(booking: Booking): void {
    this.newBooking = {
      type: booking.type,
      provider: booking.provider,
      bookingDate: booking.bookingDate,
      confirmationNumber: booking.confirmationNumber,
      cost: booking.cost,
      notes: booking.notes ?? ''
    };

    this.isEditingBooking = true;
    this.editingBookingId = booking.id;
    this.scrollToBookingForm();
    this.message = '';
    this.showBookingForm = true;
  }

  updateBooking(): void {

    this.message = '';

    if (!this.editingBookingId) return;

    if (
      !this.newBooking.type.trim() ||
      !this.newBooking.provider.trim() ||
      !this.newBooking.bookingDate
    ) {
      this.message = 'Please complete all required fields.'
      return;
    }

    if (!this.isDateWithinTrip(this.newBooking.bookingDate)) {
      this.message = 'Booking date must fall within dates of trip.';
      return;
    }

    this.tripService.updateBooking(this.editingBookingId, this.newBooking).subscribe({
      next: (updatedBooking) => {
        this.bookings = this.bookings.map(booking =>
          booking.id === this.editingBookingId ? updatedBooking : booking
        );

        this.resetBookingForm();
        this.message = 'Booking updated successfully!';
      }, error: (err) => {
        console.error('Error updating booking:', err);
        this.message = 'Could not update booking';
      }
    });
  }

  deleteBooking(id?: number): void {
    if (!id) return;

    const confirmed = window.confirm('Are you sure you want to delete this booking?');
    if (!confirmed) return;

    this.tripService.deleteBooking(id).subscribe({
      next: () => {
        this.bookings = this.bookings.filter(booking => booking.id !== id);
        this.message = 'Booking deleted successfully!';
      }, error: (err) => {
        console.error('Error deleting booking:', err);
        this.message = 'Could not delete booking';
    }
    });
  }

  resetBookingForm(): void {
    this.newBooking = {
      type: 'Hotel',
      provider: '',
      bookingDate: '',
      confirmationNumber: '',
      cost: undefined,
      notes: ''
    };

    this.isEditingBooking = false;
    this.editingBookingId = undefined;
    this.showBookingForm = false;
  }

  goBack(): void {
    this.router.navigate(['/trips']);
  }

  get isActivityDateOutsideTrip(): boolean {
    if(!this.newActivity.activityDate) return false;
    return !this.isDateWithinTrip(this.newActivity.activityDate);
  }

  get isBookingDateOutsideTrip(): boolean {
    if(!this.newBooking.bookingDate) return false;
    return !this.isDateWithinTrip(this.newBooking.bookingDate);
  }

  getTotalBookingCost(): number {
    return this.bookings.reduce((total, b) => total + (b.cost || 0), 0);
  }

  get daysUntilTrip(): number {
    if (!this.trip?.startDate) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(this.trip.startDate);
    const differenceInMs = start.getTime() - today.getTime();

    return Math.ceil(differenceInMs / (1000 * 60 * 60 * 24));
  }

}

