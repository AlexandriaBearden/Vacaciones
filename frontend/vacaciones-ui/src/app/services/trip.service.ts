import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface AuthUser {
  id: number;
  username: string;
  firstName?: string;
  homeCity?: string;
  homeState?: string;
  preferredCurrency?: string;
  preferredTemperatureUnit?: string;
  travelStyle?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  firstName: string;
  homeCity: string;
  homeState: string;
  preferredCurrency: string;
  preferredTemperatureUnit: string;
  travelStyle: string;
}

export interface Trip {
  id?: number;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: string;
  estimatedBudget?: number;
  actualCost?: number;
  notes?: string;
}

export interface Activity {
  id?: number;
  name: string;
  activityDate: string;
  location: string;
  notes?: string;
}

export interface Booking {
  id?: number;
  type: string;
  provider: string;
  bookingDate: string;
  confirmationNumber: string;
  cost?: number;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})

export class TripService {

  private apiUrl = 'http://localhost:8080/api';
  private tripsURL = `${this.apiUrl}/trips`;

  constructor(private http: HttpClient) { }

  getAll(userId: number): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${this.tripsURL}/user/${userId}`);
  }

  getTripById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.tripsURL}/${id}`)
  }

  createTrip(userId: number, trip: Trip): Observable<Trip> {
    return this.http.post<Trip>(`${this.tripsURL}/user/${userId}`, trip);
  }

  updateTrip(id:number, trip:Trip): Observable<Trip>{
    return this.http.put<Trip>(`${this.tripsURL}/${id}`, trip);
  }

  deleteTrip(id:number) {
    return this.http.delete<void>(`${this.tripsURL}/${id}`);
  }

  getActivitiesByTrip(tripId: number): Observable<Activity[]> {
    return this.http.get<Activity[]>(`${this.tripsURL}/${tripId}/activities`);
  }

  createActivity(tripId: number, activity: Activity): Observable<Activity> {
    return this.http.post<Activity>(`${this.tripsURL}/${tripId}/activities`, activity);
  }

  updateActivity(id: number, activity: Activity): Observable<Activity> {
    return this.http.put<Activity>(`${this.apiUrl}/activities/${id}`, activity);
  }

  deleteActivity(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/activities/${id}`);
  }

  getBookingsByTrip(tripId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.tripsURL}/${tripId}/bookings`);
  }

  createBooking(tripId: number, booking: Booking): Observable<Booking> {
    return this.http.post<Booking>(`${this.tripsURL}/${tripId}/bookings`, booking);
  }

  updateBooking(id: number, booking: Booking): Observable<Booking> {
    return this.http.put<Booking>(`${this.apiUrl}/bookings/${id}`, booking);
  }

  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/bookings/${id}`);
  }

  register(user: RegisterRequest): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.apiUrl}/auth/register`, user);
  }

  login(user: LoginRequest): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.apiUrl}/auth/login`, user);
  }

  updateUserProfile(userId: number, user: AuthUser): Observable<AuthUser> {
    return this.http.put<AuthUser>(`${this.apiUrl}/auth/users/${userId}`, user);
  }

}
