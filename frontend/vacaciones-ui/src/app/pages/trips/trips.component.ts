import { Component } from '@angular/core';
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {Router, RouterModule} from "@angular/router";
import {TripService, Trip, AuthUser} from "../../services/trip.service";
import { ViewChild, ElementRef } from "@angular/core";

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.css'
})

export class TripsComponent {
  trips: Trip[] = [];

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


  constructor(private tripsService: TripService, private router: Router) {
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
    const storedUser = localStorage.getItem('user');

    if(storedUser) {
    this.currentUser = JSON.parse(storedUser);
    this.loadTrips();
  } else {
    console.error('No user logged in.')}
  }

  get activeTrips(): Trip[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.trips.filter(trip => {
      if(!trip.endDate) return false;

      const end = new Date(`${trip.endDate}T00:00:00`);
      return end >= today;
    });
  }

  get pastTrips(): Trip[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.trips.filter(trip => {
      if(!trip.endDate) return false;
      const end = new Date(`${trip.endDate}T00:00:00`);
      return end < today;
    });
  }

  get filteredActiveTrips(): Trip[] {
    return this.activeTrips.filter(trip =>
        trip.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        trip.destination.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  get filteredPastTrips(): Trip[] {
    return this.pastTrips.filter(trip =>
    trip.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
    trip.destination.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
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

    return this.activeTrips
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
        this.message = 'Trip could not be saved.';
      }
    });
  }

  editTrip(trip: Trip): void {
    this.newTrip = {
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
        this.message = 'Trip could not be updated.';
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
        this.message = 'Trip could not be deleted.';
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
    localStorage.removeItem('user');
    this.router.navigate(['/']);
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
        localStorage.setItem('user', JSON.stringify(updatedUser));
        this.editableUser = null;
        this.isEditingProfile = false;
        this.message = 'Personal details updated successfully!';
      },
      error: (err) => {
        console.error('Error udpating details:', err);
        this.message = 'Profile could not be udpated.';
      }
    });
  }
}
