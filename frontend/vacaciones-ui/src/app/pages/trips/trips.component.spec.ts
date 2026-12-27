import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripsComponent } from './trips.component';

describe('TripsComponent', () => {
  let component: TripsComponent;
  let fixture: ComponentFixture<TripsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [TripsComponent]
    })
    .compileComponents();
    
    Object.assign(TestBed.inject(ActivatedRoute).snapshot.data, { user: { id: 1, username: 'tester' }, demo: true });
    fixture = TestBed.createComponent(TripsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/api/trips/user/1').flush([]);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps canceled and completed trips out of upcoming trips', () => {
    component.trips = ['Canceled','Completed','Booked'].map(status => ({
      title: status, destination: 'Paris', startDate: '2099-01-01', endDate: '2099-01-03', status
    }));
    expect(component.upcomingTrips.map(t => t.status)).toEqual(['Booked']);
    expect(component.filteredCanceledTrips.length).toBe(1);
    expect(component.pastTrips[0].status).toBe('Completed');
    component.activeTripFilter = 'canceled';
    component.searchTerm = 'London';
    expect(component.noMatches).toBeTrue();
  });

  it('includes both travel days in progress and features only a future trip', () => {
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date(2027, 2, 14, 23, 30));
      const base = {destination:'Japan', status:'Booked', startDate:'2027-03-14', endDate:'2027-03-14'};
      component.trips = [
        {...base, title:'Just started', endDate:'2027-03-15'},
        {...base, title:'Last day', startDate:'2027-03-10'},
        {...base, title:'Day trip'},
        {...base, title:'Tomorrow', startDate:'2027-03-15', endDate:'2027-03-18'},
        {...base, title:'Early start', status:'In Progress', startDate:'2027-03-16', endDate:'2027-03-18'},
        {...base, title:'Finished', status:'In Progress', startDate:'2027-03-10', endDate:'2027-03-13'}
      ];
      expect(component.upcomingTrips.map(t => t.title)).toEqual(['Tomorrow']);
      expect(component.nextUpcomingTrip?.title).toBe('Tomorrow');
      expect(component.filteredCurrentTrips.length).toBe(4);
      expect(component.pastTrips[0].title).toBe('Finished');
      component.setTripFilter('current');
      component.searchTerm = 'Last day';
      fixture.detectChanges();
      expect(component.noMatches).toBeFalse();
      expect(fixture.nativeElement.querySelector('.trip-list').textContent).toContain('Last day');
      component.setTripFilter('upcoming');
      expect(component.noMatches).toBeTrue();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('features the current trip through its last day, then returns to the next departure', () => {
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date(2027, 2, 14, 12));
      const base = {destination:'Japan', status:'Booked'};
      component.trips = [
        {...base, id:1, title:'Kyoto', startDate:'2027-03-16', endDate:'2027-03-19'},
        {...base, id:2, title:'Tokyo', startDate:'2027-03-12', endDate:'2027-03-14'}
      ];
      fixture.detectChanges();
      const hero = () => fixture.nativeElement.querySelector('.featured-trip');
      const companion = () => fixture.nativeElement.querySelector('.assistant-content');
      const http = TestBed.inject(HttpTestingController);
      const day = { activityDate:'2027-03-14', location:'Shinjuku' };
      http.expectOne('http://localhost:8080/api/trips/2/activities').flush([
        {...day, id:1, name:'Walk'},
        {...day, id:2, name:'Dinner', startTime:'18:00'},
        {...day, id:3, name:'Garden', startTime:'09:00', endTime:'10:30'},
        {...day, id:4, name:'Yesterday', activityDate:'2027-03-13'}
      ]);
      fixture.detectChanges();
      const rows = companion().querySelectorAll('li');
      expect(rows.length).toBe(3);
      expect(rows[0].textContent).toContain('Garden');
      expect(rows[0].textContent).toContain('09:00 – 10:30');
      expect(rows[0].textContent).toContain('Shinjuku');
      expect(rows[1].textContent).toContain('Dinner');
      expect(rows[2].textContent).toContain('Anytime');
      expect(companion().textContent).toContain('View your itinerary');
      expect(companion().querySelector('a').getAttribute('href')).toBe('/trips/2#itinerary');
      expect(hero().querySelector('h2').textContent).toContain('Tokyo');
      expect(hero().textContent).toContain('Day 3 of 3');
      expect(hero().querySelector('a').getAttribute('href')).toBe('/trips/2');
      expect(component.nextUpcomingTrip?.title).toBe('Kyoto');
      jasmine.clock().mockDate(new Date(2027, 2, 15, 12));
      fixture.detectChanges();
      expect(hero().querySelector('h2').textContent).toContain('Kyoto');
      expect(hero().textContent).toContain('1 day');
      expect(companion().textContent).toContain('Review your trip');
      expect(companion().querySelector('a').getAttribute('href')).toBe('/trips/1');
      http.verify();
      component.trips = [];
      expect(component.featuredTrip).toBeNull();
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
