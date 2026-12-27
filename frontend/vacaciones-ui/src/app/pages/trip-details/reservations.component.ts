import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { Booking, Trip, TripService } from '../../services/trip.service';
import { categories, categoryFor } from './reservation-data';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.css', './reservation-form.css']
})
export class ReservationsComponent {
  @Input({required: true}) trip!: Trip;
  @Input() demo = false;
  @Input() bookings: Booking[] = [];
  @Output() bookingsChange = new EventEmitter<Booking[]>();
  @ViewChild('editor') editor!: ElementRef<HTMLDialogElement>;
  readonly categories = categories;
  readonly airports: Record<string, string> = { DFW: 'Dallas–Fort Worth', HND: 'Tokyo Haneda' };
  filter = '';
  menu?: Booking;
  @Input() expanded?: Booking;
  draft = this.blank('Flight');
  error = '';
  busy = false;

  constructor(private service: TripService) {}

  ngOnInit() {
    if (this.expanded) this.filter = categoryFor(this.expanded.type).name;
  }

  get groups() {
    return categories.map(category => ({
      ...category,
      items: this.bookings.filter(b => categoryFor(b.type) === category)
        .sort((a,b) => (a.bookingDate + (a.startTime || '')).localeCompare(b.bookingDate + (b.startTime || '')))
    })).filter(group => group.items.length);
  }

  get category() { return categoryFor(this.draft.type); }
  get route() { return ['Flight', 'Transportation'].includes(this.category.name); }
  get stay() { return this.category.name === 'Accommodation'; }

  nights(b: Booking) {
    return b.endDate ? (Date.parse(b.endDate) - Date.parse(b.bookingDate)) / 86400000 : 0;
  }

  time(value?: string) {
    if (!value) return '';
    const [hour, minute] = value.split(':');
    return (Number(hour) % 12 || 12) + ':' + minute + (Number(hour) < 12 ? ' AM' : ' PM');
  }

  @HostListener('document:click', ['$event'])
  outside(event: MouseEvent) {
    if (!(event.target as Element)?.closest?.('.options')) this.menu = undefined;
  }

  @HostListener('document:keydown.escape')
  dismiss() { this.menu = undefined; }

  blank(type: string): Booking {
    return { paid: false, type, provider: '', bookingDate: '', confirmationNumber: '', currency: 'USD', status: 'Confirmed' };
  }

  open(b?: Booking) {
    this.error = '';
    this.dismiss();
    this.draft = b ? { ...b, paid: !!b.paid, status: b.status || 'Confirmed', currency: b.currency || 'USD' }
      : this.blank(this.filter || 'Flight');
    this.editor.nativeElement.showModal();
    this.editor.nativeElement.scrollTop = 0;
  }

  choose(type: string) {
    if (type === this.category.name) return;
    const { id, bookingDate, confirmationNumber, currency, status, bookingLink, cost, notes, paid, version } = this.draft;
    this.draft = { type, id, provider: '', bookingDate, confirmationNumber, currency, status, bookingLink, cost, notes, paid, version };
    this.error = '';
  }

  save() {
    if (this.busy || !this.trip.id) return;
    const b = { ...this.draft, provider: this.draft.provider.trim() };
    if (!b.provider || (this.route && (!b.origin?.trim() || !b.destination?.trim()))) {
      this.error = 'Please fill in the required details.';
      return;
    }
    if (!b.bookingDate || ((this.route || this.stay) && !b.endDate) ||
        b.bookingDate < this.trip.startDate || b.bookingDate > this.trip.endDate ||
        (b.endDate && (b.endDate < b.bookingDate || b.endDate > this.trip.endDate)) ||
        (this.stay && this.nights(b) < 1)) {
      this.error = 'Check the reservation dates against your trip dates.';
      return;
    }
    this.busy = true;
    const request = this.demo
      ? of({ ...b, id: b.id ?? Math.max(0, ...this.bookings.map(item => item.id || 0)) + 1 })
      : b.id ? this.service.updateBooking(b.id, b) : this.service.createBooking(this.trip.id, b);
    request.subscribe({
      next: saved => {
        this.busy = false;
        this.filter = this.filter ? categoryFor(saved.type).name : '';
        this.expanded = undefined;
        this.bookingsChange.emit(b.id ? this.bookings.map(item => item.id === b.id ? saved : item)
          : [...this.bookings, saved]);
        this.editor.nativeElement.close();
      },
      error: err => { this.busy = false; this.error = err.error?.message || 'Unable to save this reservation. Please try again.'; }
    });
  }

  remove(b: Booking) {
    this.dismiss();
    if (this.busy || !b.id || !confirm('Delete the reservation for ' + b.provider + '?')) return;
    this.busy = true;
    this.error = '';
    (this.demo ? of(undefined) : this.service.deleteBooking(b.id)).subscribe({
      next: () => {
        this.busy = false;
        const remaining = this.bookings.filter(item => item.id !== b.id);
        if (!remaining.some(item => categoryFor(item.type).name === this.filter)) this.filter = '';
        this.bookingsChange.emit(remaining);
      },
      error: err => { this.busy = false; this.error = err.error?.message || 'Unable to delete this reservation.'; }
    });
  }
}
