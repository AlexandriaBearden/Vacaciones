import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripDetailsComponent } from './trip-details.component';

describe('TripDetailsComponent', () => {
  let component: TripDetailsComponent;
  let fixture: ComponentFixture<TripDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [TripDetailsComponent]
    })
    .compileComponents();
    
    Object.assign(TestBed.inject(ActivatedRoute).snapshot.data, { user: { id: 1, username: 'tester' }, demo: true });
    fixture = TestBed.createComponent(TripDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the budget and keeps demo data off the API', () => {
    component.setActiveTab('budget');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Add expense');
    TestBed.inject(HttpTestingController).verify();
  });

  it('sorts timed activities before unscheduled activities', () => {
    const activityDate = component.trip!.startDate;
    const base = { activityDate, location:'Tokyo' };
    component.activities = [{...base, name:'Walk'}, {...base, name:'Lunch', startTime:'12:30'},
      {...base, name:'Breakfast', startTime:'09:00'}];
    expect(component.itineraryDays[0].activities.map(a => a.name)).toEqual(['Breakfast','Lunch','Walk']);
  });
});
