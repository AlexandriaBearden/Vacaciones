import type { Booking, Expense } from '../../services/trip.service';
import { categories, categoryFor } from './reservation-data';

export interface SavedPlace {
  version?: number;
  id: number;
  name: string;
  category: string;
  location: string;
  notes: string;
  photo?: string;
  activityId?: number;
}

export const tokyoPlaces: SavedPlace[] = [
  { id: 1, category: 'Sights', name: 'Sensō-ji Temple', location: 'Asakusa, Tokyo',
    notes: 'Arrive early to beat the crowds.', photo: 'temple', activityId: 1 },
  { id: 2, category: 'Food & drink', name: 'Tsukiji Outer Market', location: 'Tsukiji, Tokyo',
    notes: 'Try the tamagoyaki.', photo: 'market', activityId: 5 },
  { id: 3, category: 'Parks', name: 'Shinjuku Gyoen', location: 'Shinjuku, Tokyo',
    notes: 'Leave time for a walk by the pond.', photo: 'garden', activityId: 3 },
  { id: 4, category: 'Sights', name: 'Shibuya Sky', location: 'Shibuya, Tokyo',
    notes: 'Book a sunset time slot.', photo: 'sky' }
];

export type Rates = Record<string, number>;

export function summarizeCosts(bookings: Booking[], limit = 0, expenses: Expense[] = [],
                               rates: Rates = {}, reported?: number) {
  const current = bookings.filter(b => b.status !== 'Cancelled');
  const rate = (code?: string) => !code || code === 'USD' ? 1 : rates[code];
  const missing = current.filter(b => b.cost != null && !(rate(b.currency) > 0));
  const items = current.filter(b => b.cost == null || rate(b.currency) > 0)
    .map(b => ({ booking: b, category: categoryFor(b.type),
      cents: b.cost == null ? 0 : Math.round(b.cost * 100 / rate(b.currency)) }))
    .sort((a,b) => a.booking.bookingDate.localeCompare(b.booking.bookingDate));
  const groups = categories.map(category => ({
    ...category, cents: items.reduce((sum,item) => sum + (item.category === category ? item.cents : 0), 0)
  })).filter(group => group.cents > 0).sort((a,b) => b.cents - a.cents);
  const reserved = items.reduce((sum,item) => sum + item.cents, 0);
  const paid = items.reduce((sum,item) => sum + (item.booking.paid ? item.cents : 0), 0);
  const manual = expenses.reduce((sum,item) => sum + Math.round(item.amount * 100), 0);
  const itemized = manual + paid;
  // A reported total includes payments already itemized. Only count the unitemized difference.
  const spent = Math.max(itemized, Math.round((reported ?? 0) * 100));
  const unpaid = reserved - paid;
  const total = spent + unpaid;
  const budget = Math.round(limit * 100);
  return { items, groups, missing, spent: spent / 100, unpaid: unpaid / 100, paid: paid / 100,
    manual: manual / 100, unitemized: (spent - itemized) / 100,
    total: total / 100, remaining: (budget - total) / 100,
    percent: budget > 0 ? total * 100 / budget : null,
    foreign: current.some(b => b.currency && b.currency !== 'USD') };
}
