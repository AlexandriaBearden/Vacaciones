import { TodayItineraryComponent } from './today-itinerary.component';
import { AccountComponent } from '../account.component';
import { Component, ElementRef, HostListener, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {TripService, Trip, AuthUser} from "../../services/trip.service";

type TripFilter = 'all' | 'current' | 'upcoming' | 'past' | 'canceled';

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [TodayItineraryComponent, AccountComponent, CommonModule, FormsModule, RouterModule],
  templateUrl: './trips.component.html',
  styleUrls: ['./trips.component.css', './overview.css', './statistics.css', './collection.css']
})

export class TripsComponent {
  trips: Trip[] = [];

  @ViewChildren('menu') tripMenus!: QueryList<ElementRef<HTMLDetailsElement>>;

  @HostListener('document:click', ['$event'])
  closeOutsideMenus(event: MouseEvent): void {
    const path = event.composedPath();
    this.tripMenus.forEach(({ nativeElement: menu }) => {
      if (menu.open && !path.includes(menu)) {
        menu.open = false;
      }
    });
  }

  @ViewChild('tripForm') tripFormElement?: ElementRef;
  @ViewChild('reportSection') reportSectionElement?: ElementRef;


  newTrip: Trip = {
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    status: 'Planning',
    estimatedBudget: undefined,
    actualCost: undefined,
    notes: ''
  };

  message = '';
  isEditing = false;
  editingTripId?: number;
  showForm = false;
  searchTerm = '';
  reportGeneratedAt = new Date();
  showReport = false;
  currentUser: AuthUser | null = null;
  statusOptions: string[] = ['Planning', 'Booked', 'In Progress', 'Completed', 'Canceled']
  isEditingProfile = false;
  editableUser: AuthUser | null = null;


  activeTripFilter: TripFilter = 'all';

  readonly tripFilters: {
    label: string;
    value: TripFilter;
  }[] = [
    { label: 'All trips', value: 'all' },
    { label: 'In progress', value: 'current' },
    { label: 'Upcoming', value: 'upcoming' },
    { label: 'Past', value: 'past' },
    { label: 'Canceled', value: 'canceled' }
  ];

  setTripFilter(filter: TripFilter): void {
    this.activeTripFilter = filter;
  }

  constructor(private tripsService: TripService, private router: Router, private route: ActivatedRoute) {
  }

  scrollToTripForm(): void {
    setTimeout(() => {
      this.tripFormElement?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  scrollToReport(): void {
    setTimeout(() => {
      this.reportSectionElement?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  }

  ngOnInit(): void {
    this.currentUser = this.route.snapshot.data['user'];
    this.loadTrips();
  }

  private groupFor(trip: Trip, today: string): Exclude<TripFilter, 'all'> {
    if (trip.status === 'Canceled') return 'canceled';
    if (trip.status === 'Completed' || trip.endDate < today) return 'past';
    if (trip.status === 'In Progress' || trip.startDate <= today) return 'current';
    return 'upcoming';
  }

  private group(key: Exclude<TripFilter, 'all'>): Trip[] {
    const now = new Date();
    // Trip dates are local calendar days. Both travel days belong to the trip.
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    return this.trips.filter(t => this.groupFor(t, today) === key);
  }

  private matching(items: Trip[]) {
    const query = this.searchTerm.trim().toLowerCase();
    return items.filter(t => t.title.toLowerCase().includes(query) || t.destination.toLowerCase().includes(query));
  }

  get upcomingTrips() { return this.group('upcoming'); }
  get pastTrips() { return this.group('past'); }
  get filteredCurrentTrips() { return this.matching(this.group('current')); }
  get filteredUpcomingTrips() { return this.matching(this.upcomingTrips); }
  get filteredPastTrips() { return this.matching(this.pastTrips); }
  get filteredCanceledTrips() { return this.matching(this.group('canceled')); }

  get noMatches() {
    const items = this.activeTripFilter === 'all' ? this.trips : this.group(this.activeTripFilter);
    return !this.matching(items).length;
  }

  discover(city: string) {
    if ((this.showForm || this.isEditing) && !confirm('Replace your current trip draft?')) return;
    this.resetForm();
    this.startCreate();
    this.newTrip.destination = city;
    this.newTrip.title = 'Trip to ' + city.split(',')[0];
  }

  coverFor(trip: Trip, featured = false): string {
    const destination = trip.destination.toLowerCase();
    if (/\b(tokyo|japan)\b/.test(destination)) return featured ? 'japan-overview' : 'tokyo';
    if (/\b(copenhagen|denmark)\b/.test(destination)) return 'nyhavn';
    if (/\b(lisbon|portugal)\b/.test(destination)) return 'lisbon';
    return 'vacaciones-login';
  }

  get displayName(): string {
    return this.currentUser?.firstName || this.currentUser?.username || 'traveler';
  }

  get homeLocation(): string {

    const city = this.currentUser?.homeCity;
    const state = this.currentUser?.homeState;

    if (city && state) {
      return `${city}, ${state}`;
    }

    return city || state || 'Not set';

  }

  get currencyDisplay(): string {

    switch (this.currentUser?.preferredCurrency) {
      case 'USD':
        return '$ USD';

      case 'EUR':
        return '€ EUR';

      case 'GBP':
        return '£ GBP';

      case 'JPY':
        return '¥ JPY';

      case 'CAD':
        return '$ CAD';

      default:
        return this.currentUser?.preferredCurrency || '';
    }
  }


  get snapshotTrips(): Trip[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const ninetyDaysFromNow = new Date(today);
    ninetyDaysFromNow.setDate(today.getDate() + 90 );

    return this.upcomingTrips
      .filter(trip => {
        if (!trip.startDate) return false;

        const start = new Date(`${trip.startDate}T00:00:00`);
        return start >= today && start <= ninetyDaysFromNow;
      })

    .sort((a, b) =>
      Date.parse(`${a.startDate}T00:00:00`) -
      Date.parse(`${b.startDate}T00:00:00`)
    );
  }

  get nextUpcomingTrip(): Trip | null {
    return this.upcomingTrips.sort((a,b) => a.startDate.localeCompare(b.startDate))[0] ?? null;
  }

  get featuredTrip() {
    const current = this.group('current').sort((a, b) =>
      a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate)
    )[0];
    const trip = current ?? this.nextUpcomingTrip;
    if (!trip) return null;

    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const start = Date.parse(trip.startDate);
    const daysUntil = (start - today) / 86400000;
    const length = (Date.parse(trip.endDate) - start) / 86400000 + 1;
    const progress = daysUntil > 0 ? 'Underway' : 'Day ' + (1 - daysUntil) + ' of ' + length;
    return {
      ...trip,
      current: !!current,
      day: new Date(today).toISOString().slice(0, 10),
      timing: current ? progress : daysUntil + (daysUntil === 1 ? ' day' : ' days')
    };
  }

  get nextSnapshotTrip(): Trip | null {
    return this.snapshotTrips.length > 0 ? this.snapshotTrips[0] : null;
  }

  get daysUntilNextSnapshotTrip(): number | null {
    if (!this.nextSnapshotTrip) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(`${this.nextSnapshotTrip.startDate}T00:00:00`);

    const differenceInMs = start.getTime() - today.getTime();
    return Math.ceil(differenceInMs / (1000 * 60 * 60 * 24));
  }

  addTrip(): void {

    this.message = '';

    if (!this.currentUser) {
      this.message = 'Log in to create a trip.'
      return;
    }

    if (
      !this.newTrip.title.trim() ||
      !this.newTrip.destination.trim() ||
      !this.newTrip.startDate ||
      !this.newTrip.endDate ||
      !this.newTrip.status
    ) {
      this.message = 'Please complete all required fields.';
      return;
    }

    if (new Date(this.newTrip.endDate) < new Date(this.newTrip.startDate)) {
      this.message = 'End date cannot be before the start date.';
      return;
    }


    this.tripsService.createTrip(this.currentUser.id, this.newTrip).subscribe({
      next: (createdTrip) => {
        this.trips = [...this.trips, createdTrip];
        this.resetForm();
        this.refreshReportTimestamp();
        this.message = 'Trip saved successfully!';
      }, error: (err) => {
        console.error('Error creating trip:', err);
        this.message = err.error?.message || 'Trip could not be saved.';
      }
    });
  }

  editTrip(trip: Trip): void {
    this.newTrip = {
      version: trip.version,
      title: trip.title,
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      status: trip.status || 'Planning',
      estimatedBudget: trip.estimatedBudget,
      actualCost: trip.actualCost,
      notes: trip.notes ?? ''
    };

    this.isEditing = true;
    this.editingTripId = trip.id;
    this.showForm = true;
    this.scrollToTripForm();
    this.message = '';
  }

  updateTrip(): void {
    this.message = '';

    if(!this.editingTripId) return;

    if (
      !this.newTrip.title.trim() ||
      !this.newTrip.destination.trim() ||
      !this.newTrip.startDate ||
      !this.newTrip.endDate ||
      !this.newTrip.status
    ) {
      this.message = 'Please complete all required fields.';
      return;
    }

    if (new Date(this.newTrip.endDate) < new Date(this.newTrip.startDate)) {
      this.message = 'End date cannot be before start date.';
      return;
    }

    this.tripsService.updateTrip(this.editingTripId, this.newTrip).subscribe({
      next: (updatedTrip) => {
        this.trips = this.trips.map(trip =>
          trip.id === this.editingTripId ? updatedTrip : trip
        );
        this.resetForm();
        this.message = 'Trip updated successfully!';
      }, error: (err) => {
        console.error('Error updating trips:', err);
        this.message = err.error?.message || 'Trip could not be updated.';
      }
    });
  }

  deleteTrip(id?: number): void {
    if (!id) return;

    const confirmed = window.confirm("Are you sure you want to delete this trip?");
    if (!confirmed) return;

    this.tripsService.deleteTrip(id).subscribe({
      next: () => {
        this.trips = this.trips.filter(trip => trip.id !== id);
        this.refreshReportTimestamp();
        this.message = 'Trip deleted successfully!';
      }, error: (err) => {
        console.error('Error deleting trip:', err);
        this.message = err.error?.message || 'Trip could not be deleted.';
      }
    });
  }

  loadTrips(): void {
    this.tripsService.getAll(this.currentUser!.id).subscribe({
      next: (data) => {
        this.trips = data;
        this.refreshReportTimestamp();
      }, error: (err) => {
        console.error('Error loading trips:', err);
        this.message = 'Could not load trips';
      }
    });
  }



  resetForm(): void {
    this.newTrip = {
      title: '',
      destination: '',
      startDate: '',
      endDate: '',
      status: 'Planning',
      estimatedBudget: undefined,
      actualCost: undefined,
      notes: ''
    };

    this.isEditing = false;
    this.editingTripId = undefined;
    this.showForm = false;
  }

  startCreate(): void {
    if (this.showForm && !this.isEditing) {
      this.showForm = false;
      return;
    }

    this.resetForm();
    this.showForm = true;
    this.scrollToTripForm();
    this.message = '';
  }

  refreshReportTimestamp(): void {
    this.reportGeneratedAt = new Date();
  }

  generateReport(): void {
    this.reportGeneratedAt = new Date();
    this.showReport = true;
    this.scrollToReport();
  }

  hideReport(): void {
    this.showReport = false;
  }

  logout() {
    this.tripsService.logout().subscribe({
      next: () => {
        localStorage.removeItem('user');
        void this.router.navigateByUrl('/login', { replaceUrl: true });
      },
      error: () => { this.message = 'Sign out failed. Please try again.'; }
    });
  }

  startEditProfile(): void {
    if (!this.currentUser) return;

    this.editableUser = { ...this.currentUser };
    this.isEditingProfile = true;
    this.message = '';

  }

  cancelEditProfile(): void {
    this.editableUser = null;
    this.isEditingProfile = false;
  }

  saveProfile(): void {
    if (!this.currentUser || !this.editableUser) return;

    this.tripsService.updateUserProfile(this.currentUser.id, this.editableUser).subscribe({
      next: (updatedUser) => {
        this.currentUser = updatedUser;

        this.editableUser = null;
        this.isEditingProfile = false;
        this.message = 'Personal details updated successfully!';
      },
      error: (err) => {
        console.error('Error udpating details:', err);
        this.message = err.error?.message || 'Profile could not be updated.';
      }
    });
  }
}
