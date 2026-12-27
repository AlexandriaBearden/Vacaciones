import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-destination-carousel',
  standalone: true,
  templateUrl: './destination-carousel.component.html',
  styleUrl: './carousel.css'
})
export class DestinationCarouselComponent implements OnInit, OnDestroy {
  readonly slides = [
    { photo: 'positano', location: 'Amalfi Coast, Italy' },
    { photo: 'nyhavn', location: 'Copenhagen, Denmark' },
    { photo: 'fuji', location: 'Mount Fuji, Japan' }
  ];
  active = 0;
  paused = false;
  private timer?: number;

  ngOnInit(): void {
    this.paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scheduleSlide();
  }

  selectSlide(index: number): void {
    this.active = index;
    this.scheduleSlide();
  }

  togglePlayback(): void {
    this.paused = !this.paused;
    this.scheduleSlide();
  }

  private scheduleSlide(): void {
    window.clearInterval(this.timer);
    if (!this.paused) {
      this.timer = window.setInterval(() => {
        this.active = (this.active + 1) % this.slides.length;
      }, 3500);
    }
  }

  ngOnDestroy(): void {
    window.clearInterval(this.timer);
  }
}
