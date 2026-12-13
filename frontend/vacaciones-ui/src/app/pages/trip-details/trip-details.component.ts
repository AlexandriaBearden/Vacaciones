import {Component, OnInit, HostListener} from '@angular/core';
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import { TripService, Trip, Activity, Booking } from "../../services/trip.service";
import { ViewChild, ElementRef } from "@angular/core";

type TripWorkspaceTab =
  | 'overview'
  | 'itinerary'
  | 'reservations'
  | 'saved-places'
  | 'budget';

interface ItineraryDay {
  dayNumber: number;
  date: string;
  activities: Activity[];
}

interface SavedPlace {
  id: number;
  name: string;
  category: string;
  location: string;
  notes?: string;
}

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
  savedPlaces: SavedPlace[] = [];

  activeTab: TripWorkspaceTab = 'overview';
  openActivityMenuId: number | null = null;

  readonly workspaceTabs: ReadonlyArray<{
    id: TripWorkspaceTab;
    label: string;
  }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'itinerary', label: 'Itinerary' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'saved-places', label: 'Saved Places' },
    { id: 'budget', label: 'Budget' },
  ];

  openActivityDialog(): void {
    const dialog = this.activityDialog?.nativeElement;

    if(dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  setActiveTab(tab: TripWorkspaceTab): void {
    this.closeActivityMenu();
    this.activeTab = tab;
  }

  trackByDay(index: number, day: ItineraryDay): string {
    return day.date;
  }

  toggleActivityMenu(activityId?: number): void {
    if (activityId === undefined) return;

    this.openActivityMenuId =
      this.openActivityMenuId === activityId
        ? null
        : activityId;
  }

  closeActivityMenu(): void {
    this.openActivityMenuId = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;

    if (
      target instanceof Element &&
      !target.closest('.activity-actions')
    ) {
      this.closeActivityMenu();
    }
  }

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
  @ViewChild('activityDialog') activityDialog?: ElementRef<HTMLDialogElement>;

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
    private tripService: TripService
  ) {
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

  get itineraryDays(): ItineraryDay[] {
    if (!this.trip) return [];

    const start = new Date(this.trip.startDate);
    const end = new Date(this.trip.endDate);

    const days: ItineraryDay[] = [];
    const current = new Date(start);

    while (current <= end) {
      const date = current.toISOString().slice(0,10);

      days.push({
        dayNumber: days.length +1,
        date: date,
        activities: this.activities.filter(
          activity => activity.activityDate === date
        )
      });

      current.setUTCDate(current.getUTCDate() + 1);
    }

    return days;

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
  /*  this.route.paramMap.subscribe(params => {
      this.tripId = Number(params.get('id'));
      this.loadTrip();
      this.loadActivities();
      this.loadBookings();
    }); */

    this.tripId = 1;

    this.trip = {
      id: 1,
      title: 'Japan 2027',
      destination: 'Tokyo, Japan',
      startDate: '2027-03-12',
      endDate: '2027-03-19',
      status: 'Planning',
      estimatedBudget: 5000,
      actualCost: 0,
      notes: 'Explore Tokyo'
    };

    this.activities = [
      {
        id: 1,
        name: 'Explore Sensō-ji Temple',
        activityDate: '2027-03-14',
        location: 'Asakusa, Tokyo',
        notes: 'Visit early to avoid the crowds.'
      },
      {
        id: 2,
        name: 'Explore Nakamise Shopping Street',
        activityDate: '2027-03-14',
        location: 'Asakusa, Tokyo',
        notes: 'Browse traditional shops and try local snacks.'
      },
      {
        id: 3,
        name: 'Visit Shinjuku Gyoen',
        activityDate: '2027-03-15',
        location: 'Shinjuku, Tokyo',
        notes: 'Spend the morning exploring the gardens.'
      },
      {
        id: 4,
        name: 'Explore Shibuya',
        activityDate: '2027-03-15',
        location: 'Shibuya, Tokyo',
        notes: ''
      },
      {
        id: 5,
        name: 'Visit Tsukiji Outer Market',
        activityDate: '2027-03-16',
        location: 'Tsukiji, Tokyo',
        notes: 'Breakfast and local food.'
      }
    ];

  }

  loadTrip(): void {
    this.tripService.getTripById(this.tripId).subscribe({
      next: (data) => {
        this.trip = data;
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

  startCreateActivity(date?: string): void {
    this.resetActivityForm();

    if (date) {
      this.newActivity.activityDate = date;
    }

    this.showActivityForm = true;
    this.message = '';
    this.openActivityDialog();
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
    this.message = '';
    this.showActivityForm = true;
    this.openActivityDialog();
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
    this.activityDialog?.nativeElement.close();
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

