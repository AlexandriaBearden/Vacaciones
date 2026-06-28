import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map, switchMap } from 'rxjs/operators';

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

export interface WeatherLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface WeatherSummary {
  location: WeatherLocation;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  weatherDescription: string;
  maxTemp: number;
  minTemp: number;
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

  getWeatherForDestination(destination: string, unit: 'F' | 'C' = 'F'): Observable<WeatherSummary> {
    const searchTerm = destination.split(',')[0].trim();

    const geocodeUrl =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchTerm)}&count=1&language=en&format=json`;

    console.log('Weather search term:', searchTerm);

    return this.http.get<any>(geocodeUrl).pipe(
      switchMap((geoResponse) => {
        console.log('Geocode response:', geoResponse);

        const location = geoResponse.results?.[0];

        if (!location) {
          throw new Error(`Location not found for: ${searchTerm}`);
        }

        const temperatureUnit = unit === 'C' ? 'celsius' : 'fahrenheit';

        const weatherUrl =
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}` +
          `&current=temperature_2m,apparent_temperature,weather_code` +
          `&daily=temperature_2m_max,temperature_2m_min` +
          `&temperature_unit=${temperatureUnit}&forecast_days=1`;

        return this.http.get<any>(weatherUrl).pipe(
          map((weatherResponse) => {
            console.log('Weather response:', weatherResponse);

            return {
              location: {
                name: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude,
                timezone: location.timezone
              },
              temperature: weatherResponse.current.temperature_2m,
              apparentTemperature: weatherResponse.current.apparent_temperature,
              weatherCode: weatherResponse.current.weather_code,
              weatherDescription: this.getWeatherDescription(weatherResponse.current.weather_code),
              maxTemp: weatherResponse.daily.temperature_2m_max[0],
              minTemp: weatherResponse.daily.temperature_2m_min[0]
            };
          })
        );
      })
    );
  }

  private getWeatherDescription(code:number): string {
    const weatherCodes: {[key: number]: string} = {
      0: 'Clear sky',
      1: 'Mostly clear',
      2: 'Partly Cloudy',
      3: 'Cloudy',
      45: 'Foggy',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Light rain',
      63: 'Rain',
      65: 'Heavy rain',
      71: 'Light snow',
      73: 'Snow',
      75: 'Heavy snow',
      80: 'Light showers',
      81: 'Showers',
      82: 'Heavy showers',
      95: 'Thunderstorm'
    };

    return weatherCodes[code] || 'Weather Unavailable'
  }

}
