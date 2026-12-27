import { of } from 'rxjs';
import { SavedPlace, summarizeCosts, tokyoPlaces } from './trip-planning';
import { ReservationsComponent } from './reservations.component';
import { categoryFor, sampleReservations } from './reservation-data';
import {Component, OnInit, HostListener} from '@angular/core';
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import { TripService, Trip, Activity, Booking, Expense } from "../../services/trip.service";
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

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [ CommonModule, FormsModule, RouterModule, ReservationsComponent],
  templateUrl: './trip-details.component.html',
  styleUrls: [
    './trip-details.component.css', './trip-header.css', './trip-overview.css',
    './trip-tabs.css', './planning.css', './places.css', './budget.css', './activity-dialog.css', './timeline.css', './trip-responsive.css'
  ]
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
    this.reviewBooking = undefined;
    this.menuPlace = undefined;
    this.message = '';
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
    if (!(target instanceof Element) || !target.closest('.place-actions')) this.menuPlace = undefined;

    if (
      target instanceof Element &&
      !target.closest('.activity-actions')
    ) {
      this.closeActivityMenu();
    }
  }

  get demo(): boolean { return this.route.snapshot.data['demo'] === true; }

  message = '';
  isEditingActivity = false;
  editingActivityId?: number;
  showActivityForm = false;
  @ViewChild('activityFormRef') activityFormElement?: ElementRef;
  @ViewChild('activityDialog') activityDialog?: ElementRef<HTMLDialogElement>;

  newActivity: Activity = {
    name: '',
    activityDate: '',
    location: '',
    notes: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tripService: TripService
  ) {
  }

  reviewBooking?: Booking;
  get traveler(): string {
    const user = this.route.snapshot.data['user'];
    return user?.firstName || user?.username || (this.demo ? 'Alex' : 'Traveler');
  }

  get today(): string {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  get city() { return this.trip?.destination.split(',')[0].trim() || 'Your destination'; }

  get cover() {
    const place = this.trip?.destination || '';
    if (/tokyo|japan/i.test(place)) return 'japan-overview';
    if (/copenhagen|denmark/i.test(place)) return 'nyhavn';
    if (/lisbon|portugal/i.test(place)) return 'lisbon';
    return 'vacaciones-login';
  }

  get tips() {
    const month = Number(this.trip?.startDate.slice(5, 7));
    if (this.city === 'Tokyo' && month === 3)
      return ['Cool spring mornings', 'Pack a light jacket', 'Keep an IC card handy'];
    if (this.city === 'Copenhagen' && month === 7)
      return ['Long summer evenings', 'Pack a rain layer', 'Plan a walk along Nyhavn'];
    if (this.city === 'Lisbon' && month === 7)
      return ['Warm summer afternoons', 'Pack shoes for cobbled hills', 'Explore Alfama early'];
    return ['Check the local forecast', 'Pack for your planned activities', 'Save an offline map of ' + this.city];
  }

  get pending() {
    return this.bookings.find(b => b.status === 'Pending' && (b.endDate || b.bookingDate) >= this.today);
  }

  openPlan(booking?: Booking) {
    this.setActiveTab(booking ? 'reservations' : 'itinerary');
    this.reviewBooking = booking;
  }

  get plans() {
    const activities = this.activities.map(a => ({
      date: a.activityDate, title: a.name, subtitle: [a.location, a.startTime].filter(Boolean).join(' · '), time: a.startTime, booking: undefined,
      icon: 'M2 9l10-6 10 6H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20'
    }));
    const bookings = this.bookings.filter(b => b.status !== 'Cancelled').map(b => {
      const category = categoryFor(b.type);
      const route = b.origin && b.destination;
      const time = b.startTime ? new Date('2000-01-01T' + b.startTime)
        .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';
      const label = route ? b.provider : category.name === 'Accommodation' ? 'Check-in' : b.destination || category.name;
      return { date: b.bookingDate, time: b.startTime, title: route ? b.origin + ' → ' + b.destination : b.provider,
        subtitle: [label, time].filter(Boolean).join(' · '), booking: b, icon: category.icon };
    });
    const today = this.today;
    const past = !!this.trip && this.trip.endDate < today;
    return [...bookings, ...activities].filter(plan => past || plan.date >= today)
      .sort((a,b) => a.date.localeCompare(b.date) ||
        (a.time || '24:00').localeCompare(b.time || '24:00')).slice(0,3);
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
        ).sort((a,b) => (a.startTime || '24:00').localeCompare(b.startTime || '24:00'))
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

  ngOnInit(): void {
    this.tripId = Number(this.route.snapshot.paramMap.get('id')) || 1;
    this.initializeTrip();
    if (!this.demo) {
      this.tripService.getExpenses(this.tripId).subscribe({
        next: items => { this.expenses = items; this.expensesReady = true; },
        error: () => this.storageWarning = 'Expenses unavailable. Reload before using the budget.'
      });
      if (this.currency !== 'USD') this.loadRates();
    }
    if (this.demo) this.restorePlanning();
    else {
      const tab = this.route.snapshot.fragment;
      if (tab === 'saved-places' || tab === 'itinerary') this.activeTab = tab;
      this.tripService.getPlaces(this.tripId).subscribe({
        next: places => this.savedPlaces = places,
        error: () => this.storageWarning = 'Unable to load saved places. Reload to try again.'
      });
    }
  }

  private initializeTrip() {
    if (!this.demo) {
      this.loadTrip();
      this.loadActivities();
      this.loadBookings();
      return;
    }

    if (this.tripId === 2 || this.tripId === 3) {
      this.trip = this.tripId === 2
        ? { id: 2, title: 'Summer in Denmark', destination: 'Copenhagen, Denmark',
            startDate: '2027-07-10', endDate: '2027-07-16', status: 'Planning', estimatedBudget: 3500, notes: '' }
        : { id: 3, title: 'Portugal', destination: 'Lisbon, Portugal',
            startDate: '2026-07-10', endDate: '2026-07-17', status: 'Completed', estimatedBudget: 4000, notes: '' };
      return;
    }
    this.savedPlaces = tokyoPlaces.map(p => ({ ...p }));
    this.bookings = sampleReservations();
    this.trip = {
      id: 1,
      title: 'Japan, 2027',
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
        void this.router.navigateByUrl('/trips', { replaceUrl: true });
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

    if (this.addingActivity) return;
    this.addingActivity = true;
    const source = this.scheduling;
    const request = this.demo ? of({ ...this.newActivity, id: Date.now() })
      : source ? this.tripService.schedulePlace(this.tripId, source.id, this.newActivity)
      : this.tripService.createActivity(this.tripId, this.newActivity);
    request.subscribe({
      next: (createdActivity) => {
        this.activities = [...this.activities, createdActivity];
        this.addingActivity = false;
        if (source) {
          source.activityId = createdActivity.id;
          if (!this.demo) this.tripService.getPlaces(this.tripId).subscribe({
            next: places => {
              const linked = places.find(place => place.id === source.id);
              if (linked && linked.activityId === createdActivity.id) Object.assign(source, linked);
            },
            error: () => this.storageWarning = 'Reload saved places before editing this place.'
          });
        }
        this.persistPlanning();

        this.resetActivityForm();

        this.message = 'Activity saved successfully!';
      },
      error: err => {
        this.addingActivity = false;
        this.message = err.status === 409 ? 'Already scheduled. Reload to see your itinerary.'
          : err.error?.message || 'Unable to save this activity.';
      }
    });
  }

  editActivity(activity: Activity): void {
    this.newActivity = {
      version: activity.version, startTime: activity.startTime, endTime: activity.endTime,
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

    (this.demo ? of({ ...this.newActivity, id: this.editingActivityId })
      : this.tripService.updateActivity(this.editingActivityId, this.newActivity)).subscribe({
      next: (updatedActivity) => {
        this.activities = this.activities.map(activity =>
          activity.id === this.editingActivityId ? updatedActivity : activity
        );

        this.resetActivityForm();
        this.persistPlanning();
        this.message = 'Activity updated successfully!';
      }, error: (err) => {
        console.error('Error updating activity:', err);
        this.message = err.error?.message || 'Activity could not be updated.';
      }
    });
  }

  deleteActivity(id?: number): void {
    if (!id) return;

    const confirmed = window.confirm('Are you sure you want to delete this activity?');
    if (!confirmed) return;

    (this.demo ? of(undefined) : this.tripService.deleteActivity(id)).subscribe({
      next: () => {
        this.activities = this.activities.filter(activity => activity.id !== id);
        this.savedPlaces.forEach(p => { if (p.activityId === id) delete p.activityId; });
        this.persistPlanning();
        this.message = 'Activity deleted successfully!';
      }, error: (err) => {
        console.error('Error deleting activity:', err);
        this.message = err.error?.message || 'Activity could not be deleted.';
      }
    });
  }

  resetActivityForm(): void {
    this.scheduling = undefined;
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
        this.bookingsReady = true;
        if (this.currency === 'USD' && this.budget.foreign) this.loadRates();
      }, error: (err) => {
        console.error('Error loading bookings:', err);
        this.message = 'Could not load bookings';
      }
    })
  }

  goBack(): void {
    this.router.navigate(['/trips']);
  }

  get isActivityDateOutsideTrip(): boolean {
    if(!this.newActivity.activityDate) return false;
    return !this.isDateWithinTrip(this.newActivity.activityDate);
  }

  readonly placeTypes = ['Sights', 'Food & drink', 'Parks', 'Shopping', 'Other'];
  placeFilter = 'All';
  menuPlace?: SavedPlace;
  scheduling?: SavedPlace;
  draftPlace = this.blankPlace();
  draftBudget?: number;
  storageWarning = '';
  addingActivity = false;
  savingPlace = false;
  placeError = '';
  savingBudget = false;
  budgetError = '';

  get filters() {
    return ['All', ...this.placeTypes.filter(type => this.savedPlaces.some(p => p.category === type))];
  }

  get visiblePlaces() {
    return this.savedPlaces.filter(p => this.placeFilter === 'All' || p.category === this.placeFilter);
  }

  private blankPlace(): SavedPlace {
    return { id: 0, name: '', location: '', notes: '', category: 'Sights' };
  }

  editPlace(dialog: HTMLDialogElement, place?: SavedPlace) {
    this.menuPlace = undefined;
    this.placeError = '';
    this.draftPlace = place ? { ...place } : this.blankPlace();
    dialog.showModal();
  }

  savePlace(dialog: HTMLDialogElement) {
    const p = { ...this.draftPlace };
    p.name = p.name.trim();
    p.location = p.location.trim();
    if (!p.name || !p.location) return;
    if (this.savingPlace) return;
    this.savingPlace = true;
    const request = this.demo ? of({ ...p, id: p.id || Date.now() })
      : this.tripService.savePlace(this.tripId, p);
    request.subscribe({
      next: saved => {
        this.savedPlaces = p.id ? this.savedPlaces.map(item => item.id === p.id ? saved : item)
          : [saved, ...this.savedPlaces];
        this.placeFilter = 'All';
        this.persistPlanning();
        this.savingPlace = false;
        dialog.close();
      },
      error: err => {
        this.savingPlace = false;
        this.placeError = err.error?.message || 'Unable to save this place. Please try again.';
      }
    });
  }

  removePlace(place: SavedPlace) {
    this.menuPlace = undefined;
    if (!confirm('Remove ' + place.name + ' from saved places? Existing activities will stay on your itinerary.')) return;
    (this.demo ? of(undefined) : this.tripService.removePlace(this.tripId, place.id)).subscribe({
      next: () => {
        this.savedPlaces = this.savedPlaces.filter(p => p.id !== place.id);
        if (!this.filters.includes(this.placeFilter)) this.placeFilter = 'All';
        this.persistPlanning();
      },
      error: () => this.storageWarning = 'Unable to remove this place. Reload and try again.'
    });
  }

  schedule(place: SavedPlace) {
    this.startCreateActivity();
    this.scheduling = place;
    this.newActivity = { name: place.name, location: place.location, notes: place.notes, activityDate: '' };
  }

  private get planningKey() {
    const owner = this.route.snapshot.data['user']?.id ?? 'guest';
    return ['vacaciones', 'planning-v1', this.demo ? 'demo' : 'live', owner, this.tripId].join(':');
  }

  @HostListener('window:storage', ['$event'])
  syncPlanning(event: StorageEvent) {
    if (!this.demo || event.key !== this.planningKey) return;
    this.restorePlanning();
    this.menuPlace = undefined;
    if (!this.filters.includes(this.placeFilter)) this.placeFilter = 'All';
  }

  private restorePlanning() {
    try {
      const state = JSON.parse(localStorage.getItem(this.planningKey) || '{}');
      if (Array.isArray(state.places)) this.savedPlaces = state.places;
      if (this.demo && this.trip) {
        if (Array.isArray(state.expenses)) this.expenses = state.expenses;
        if (Array.isArray(state.activities)) this.activities = state.activities;
        if (Number.isFinite(state.limit)) this.trip.estimatedBudget = state.limit;
      }
    } catch { this.storageWarning = 'Could not read saved trip details on this device.'; }
  }

  private persistPlanning(budgetOnly = false) {
    if (!this.demo) return;
    try {
      const state = JSON.parse(localStorage.getItem(this.planningKey) || '{}');
      if (budgetOnly) {
        state.limit = this.trip?.estimatedBudget;
      } else {
        state.places = this.savedPlaces;
        state.expenses = this.expenses;
        if (this.demo) state.activities = this.activities;
      }
      localStorage.setItem(this.planningKey, JSON.stringify(state));
      this.storageWarning = '';
    } catch { this.storageWarning = 'Changes are temporary. Browser storage is unavailable.'; }
  }

  saveBudget(dialog: HTMLDialogElement) {
    if (!this.trip || this.savingBudget || this.draftBudget == null || this.draftBudget < 0) return;
    const updated = { ...this.trip, estimatedBudget: this.draftBudget };
    this.savingBudget = true;
    (this.demo ? of(updated) : this.tripService.updateBudget(this.tripId, this.draftBudget, this.trip.version)).subscribe({
      next: saved => {
        this.trip = saved;
        if (this.demo) this.persistPlanning(true);
        this.savingBudget = false;
        dialog.close();
      },
      error: err => {
        this.savingBudget = false;
        this.budgetError = err.error?.message || 'Unable to update the budget. Please try again.';
      }
    });
  }

  expenses: Expense[] = [];
  expensesReady = false;
  bookingsReady = false;
  get totalsReady() { return this.demo || (this.expensesReady && this.bookingsReady); }
  draftExpense: Expense = { description: '', amount: 0, spentOn: '' };
  savingExpense = false;
  expenseError = '';
  rates: Record<string, number> = {};
  rateDate = '';
  rateError = false;
  weather = '';
  get currency() { return this.route.snapshot.data['user']?.preferredCurrency || 'USD'; }

  updateBookings(items: Booking[]) {
    this.bookings = items;
    if (!this.demo && this.budget.foreign && !this.rateDate) this.loadRates();
  }

  async loadRates() {
    try {
      const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD',
        { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.base !== 'USD' || !data.rates) throw new Error();
      this.rates = data.rates;
      this.rateDate = data.date;
      this.rateError = false;
    } catch { this.rateError = true; }
  }

  async loadWeather(city = this.city) {
    this.weather = 'Loading weather…';
    const unit = this.route.snapshot.data['user']?.preferredTemperatureUnit === 'F' ? 'fahrenheit' : 'celsius';
    const read = async (url: string) => {
      const res = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error();
      return res.json();
    };
    try {
      const geo = await read('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city));
      const place = geo.results?.[0];
      if (!place) { this.weather = 'City not found. Try a nearby city.'; return; }
      const result = await read('https://api.open-meteo.com/v1/forecast?current=temperature_2m&temperature_unit='
        + unit + '&latitude=' + place.latitude + '&longitude=' + place.longitude);
      this.weather = place.name + ', ' + place.country + ' now · ' + result.current.temperature_2m
        + result.current_units.temperature_2m;
    } catch { this.weather = 'Weather is unavailable. Try again later.'; }
  }

  editExpense(dialog: HTMLDialogElement, entry?: Expense) {
    this.expenseError = '';
    this.draftExpense = entry ? { ...entry } : { description: '', amount: 0, spentOn: this.today };
    dialog.showModal();
  }

  saveExpense(dialog: HTMLDialogElement) {
    if (this.savingExpense || !this.draftExpense.description.trim() || !(this.draftExpense.amount > 0)) return;
    this.savingExpense = true;
    const item = { ...this.draftExpense };
    (this.demo ? of({ ...item, id: item.id || Date.now() }) : this.tripService.saveExpense(this.tripId, item))
      .subscribe({
        next: saved => {
          this.expenses = [saved, ...this.expenses.filter(x => x.id !== saved.id)]
            .sort((a,b) => b.spentOn.localeCompare(a.spentOn));
          this.persistPlanning();
          this.savingExpense = false;
          dialog.close();
        },
        error: err => {
          this.savingExpense = false;
          this.expenseError = err.error?.message || 'Unable to save expense.';
        }
      });
  }

  removeExpense(item: Expense, dialog: HTMLDialogElement) {
    if (this.savingExpense || !item.id || !confirm('Remove this expense?')) return;
    this.savingExpense = true;
    (this.demo ? of(undefined) : this.tripService.deleteExpense(this.tripId, item.id)).subscribe({
      next: () => {
        this.expenses = this.expenses.filter(x => x.id !== item.id);
        this.persistPlanning();
        this.savingExpense = false;
        dialog.close();
      },
      error: () => { this.savingExpense = false; this.expenseError = 'Unable to remove expense.'; }
    });
  }

  get budget() {
    return summarizeCosts(this.bookings, this.trip?.estimatedBudget, this.expenses, this.rates, this.trip?.actualCost);
  }

  get daysUntilTrip(): number {
    if (!this.trip?.startDate) return 0;

    return (Date.parse(this.trip.startDate) - Date.parse(this.today)) / 86400000;
  }
}
