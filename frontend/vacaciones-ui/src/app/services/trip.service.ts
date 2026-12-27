import type { SavedPlace } from '../pages/trip-details/trip-planning';
import { apiUrl } from './session';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface AuthUser {
  version?: number;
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

export interface Expense {
  id?: number;
  version?: number;
  description: string;
  amount: number;
  spentOn: string;
}

export interface Trip {
  version?: number;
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
  startTime?: string;
  endTime?: string;
  version?: number;
  id?: number;
  name: string;
  activityDate: string;
  location: string;
  notes?: string;
}

export interface Booking {
  paid?: boolean;
  version?: number;
  reference?: string;
  origin?: string;
  destination?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  quantity?: number;
  status?: string;
  currency?: string;
  bookingLink?: string;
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

  private apiUrl = apiUrl;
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

  updateBudget(id: number, estimatedBudget: number, version?: number) {
    return this.http.put<Trip>(`${this.tripsURL}/${id}/budget`, { estimatedBudget, version });
  }

  getExpenses(tripId: number) {
    return this.http.get<Expense[]>(this.tripsURL + '/' + tripId + '/expenses');
  }

  saveExpense(tripId: number, entry: Expense) {
    const url = this.tripsURL + '/' + tripId + '/expenses';
    return entry.id ? this.http.put<Expense>(url + '/' + entry.id, entry)
      : this.http.post<Expense>(url, entry);
  }

  deleteExpense(tripId: number, id: number) {
    return this.http.delete<void>(this.tripsURL + '/' + tripId + '/expenses/' + id);
  }

  getPlaces(tripId: number) {
    return this.http.get<SavedPlace[]>(`${this.tripsURL}/${tripId}/places`);
  }

  savePlace(tripId: number, place: SavedPlace) {
    const url = `${this.tripsURL}/${tripId}/places`;
    const { name, location, category, notes } = place;
    const body = { name, location, category, notes, version: place.version };
    return place.id ? this.http.put<SavedPlace>(`${url}/${place.id}`, body)
      : this.http.post<SavedPlace>(url, body);
  }

  removePlace(tripId: number, id: number) {
    return this.http.delete<void>(`${this.tripsURL}/${tripId}/places/${id}`);
  }

  schedulePlace(tripId: number, id: number, activity: Activity) {
    return this.http.post<Activity>(`${this.tripsURL}/${tripId}/places/${id}/activity`, activity);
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

  logout(): Observable<void> {
    return this.http.post<void>(apiUrl + '/auth/logout', {});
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
