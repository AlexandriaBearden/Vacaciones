import { Booking } from '../../services/trip.service';

export const categories = [
  { name: 'Flight', title: 'Flights', provider: 'Airline', icon: 'M2 14l8-4V4q2-5 4 0v6l8 4v2l-8-2v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 2Z' },
  { name: 'Accommodation', title: 'Accommodation', provider: 'Property name', icon: 'M3 20V5m0 11h18v4m0-4v-5H10v5M5 10h3v3H5z' },
  { name: 'Transportation', title: 'Transportation', provider: 'Transport provider', icon: 'M5 18V4Q12 1 19 4v14ZM5 12h14M9 15h.1M15 15h.1M9 18l-3 4m9-4 3 4' },
  { name: 'Experience', title: 'Experiences', provider: 'Experience name', icon: 'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 8v2m0 4v2' },
  { name: 'Dining', title: 'Dining', provider: 'Restaurant', icon: 'M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-5 3-4 11h4' },
  { name: 'Other', title: 'Other', provider: 'Reservation name', icon: 'M4 12h1m6 0h1m6 0h1' }
];

const legacy: Record<string, string> = {
  Hotel: 'Accommodation', Train: 'Transportation', 'Rental Car': 'Transportation',
  Excursion: 'Experience', Restaurant: 'Dining'
};

export function categoryFor(type: string) {
  return categories.find(c => c.name === (legacy[type] || type)) ?? categories[5];
}

export function sampleReservations(): Booking[] {
  const base = { confirmationNumber: '', status: 'Confirmed', currency: 'USD' };
  const flight = { ...base, type: 'Flight', provider: 'Delta Air Lines' };
  return [
    { ...flight, id: 1, cost: 750, reference: 'DL 167', origin: 'DFW', destination: 'HND',
      bookingDate: '2027-03-12', endDate: '2027-03-13', startTime: '10:20', endTime: '15:00' },
    { ...flight, id: 2, cost: 750, reference: 'DL 168', origin: 'HND', destination: 'DFW',
      bookingDate: '2027-03-19', endDate: '2027-03-19', startTime: '18:00', endTime: '16:10' },
    { ...base, id: 3, cost: 900, type: 'Accommodation', provider: 'Hotel in Shinjuku',
      destination: 'Tokyo, Japan', quantity: 2, bookingDate: '2027-03-13', endDate: '2027-03-19',
      startTime: '15:00', endTime: '11:00' },
    { ...base, id: 4, cost: 100, type: 'Experience', provider: 'Digital art museum', status: 'Pending',
      bookingDate: '2027-03-15', startTime: '11:00', quantity: 2 }
  ];
}
