import { Component, Input, OnChanges } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { catchError, map, Observable, of } from 'rxjs';
import { Activity, TripService } from '../../services/trip.service';

@Component({
  standalone: true,
  selector: 'app-today-itinerary',
  imports: [AsyncPipe],
  styles: [`
    :host { display:block; margin:12px 0; overflow-wrap:anywhere }
    ul { list-style:none; margin:0; padding:0 }
    li { display:flex; align-items:baseline; gap:6px 16px; flex-wrap:wrap; padding:8px 0 }
    li + li { border-top:var(--line) }
    time { font-variant-numeric:tabular-nums; font-size:14px; min-width:104px }
    div { flex:1 1 130px }
    strong { font-weight:600 }
    small { display:block; color:var(--muted); font-size:14px }
    p { margin:0 }
    button { font:inherit; background:none; border:0; text-decoration:underline; cursor:pointer }
  `],
  template: `
    @if (schedule | async; as result) {
      @if (result.failed) {
        <p role="alert">Couldn’t load your itinerary. <button (click)="load()">Try again</button></p>
      } @else if (result.items.length) {
        <ul aria-label="Today's itinerary">
          @for (item of result.items; track item.id) {
            <li>
              @if (item.startTime) {
                <time [attr.datetime]="item.startTime">{{ item.startTime }}{{ item.endTime ? ' – ' + item.endTime : '' }}</time>
              } @else { <small>Anytime</small> }
              <div><strong>{{ item.name }}</strong>
                @if (item.location) { <small>{{ item.location }}</small> }
              </div>
            </li>
          }
        </ul>
      } @else { <p>No activities planned for today.</p> }
    } @else { <p role="status">Loading your itinerary…</p> }
  `
})
export class TodayItineraryComponent implements OnChanges {
  @Input({required:true}) tripId!: number;
  @Input({required:true}) day!: string;
  schedule!: Observable<{items: Activity[], failed: boolean}>;

  constructor(private trips: TripService) {}

  ngOnChanges() { this.load(); }

  load() {
    this.schedule = this.trips.getActivitiesByTrip(this.tripId).pipe(
      map(activities => ({
        items: activities.filter(a => a.activityDate === this.day)
          .sort((a,b) => (a.startTime || '24:00').localeCompare(b.startTime || '24:00')),
        failed: false
      })),
      catchError(() => of({items: [], failed: true}))
    );
  }
}
