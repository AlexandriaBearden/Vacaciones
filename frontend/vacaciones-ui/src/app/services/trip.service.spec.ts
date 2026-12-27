import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TripService } from './trip.service';

describe('TripService', () => {
  let service: TripService;

  beforeEach(() => {
    TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});
    service = TestBed.inject(TripService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('sends only the budget and revision for a budget change', () => {
    service.updateBudget(4, 125.5, 2).subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/api/trips/4/budget');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({estimatedBudget:125.5, version:2});
    req.flush({});
  });
});
