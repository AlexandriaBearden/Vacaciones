import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DestinationCarouselComponent } from '../login/destination-carousel.component';

@Component({
  standalone: true,
  selector: 'app-landing',
  imports: [RouterLink, DestinationCarouselComponent],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css', './preview.css', './sections.css', './footer.css']
})
export class LandingComponent implements OnInit {
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  readonly features = [
    { title: 'Itinerary', text: 'Plan each day, from breakfast to the last train.', icon: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18' },
    { title: 'Reservations', text: 'Keep reservations, stays, and tickets together.', icon: 'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 8v2m0 4v2' },
    { title: 'Saved places', text: 'Collect the cafés and sights you want to visit.', icon: 'M5 3h14v18l-7-5-7 5Z' },
    { title: 'Budget', text: 'See what you’ve booked and what’s left to spend.', icon: 'M3 7V5l15-3v5M3 7h18v14H3zM21 12h-7v5h7' }
  ];
  readonly tabs = ['Overview', 'Itinerary', 'Reservations', 'Budget'];
  active = 'Overview';
  readonly plane = 'M2 14l8-4V4q2-5 4 0v6l8 4v2l-8-2v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 2Z';
  readonly bed = 'M3 20V5m0 11h18v4m0-4v-5H10v5M5 10h3v3H5z';
  readonly reservations = [
    { title: 'DFW → HND', note: 'Mar 12 · Delta Air Lines', icon: this.plane, amount: 850 },
    { title: 'Hotel in Shinjuku', note: 'Mar 13–19 · 6 nights', icon: this.bed, amount: 900 },
    { title: 'Digital art museum', note: 'Mar 15 · 2 tickets', icon: this.features[1].icon, amount: 50 },
    { title: 'HND → DFW', note: 'Mar 19 · Delta Air Lines', icon: this.plane, amount: 700 }
  ];
  readonly days = [
    ['Mar 14', 'Sensō-ji Temple', 'Asakusa'],
    ['Mar 14', 'Nakamise Shopping Street', 'Asakusa'],
    ['Mar 15', 'Digital art museum', '11:00 AM'],
    ['Mar 15', 'Shinjuku Gyoen', 'Shinjuku'],
    ['Mar 16', 'Tsukiji Outer Market', 'Tsukiji']
  ];
  readonly booked = this.reservations.reduce((sum, b) => sum + b.amount, 0);
  readonly remaining = 7500 - this.booked;
}
