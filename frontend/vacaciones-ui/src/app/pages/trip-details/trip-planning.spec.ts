import { summarizeCosts } from './trip-planning';
import type { Booking } from '../../services/trip.service';

describe('Trip spending', () => {
  const booking: Booking = { type:'Dining', provider:'Cafe', bookingDate:'2027-03-12',
    confirmationNumber:'', cost:10.2, currency:'USD', paid:true };
  const extra = { description:'Metro', amount:0.1, spentOn:'2027-03-12' };

  it('counts payments once and reserves only unpaid amounts', () => {
    const costs = summarizeCosts([booking, {...booking, paid:false}, {...booking,status:'Cancelled'}],
      100, [extra], {}, 15);
    expect(costs.spent).toBe(15);
    expect(costs.unitemized).toBe(4.7);
    expect(costs.remaining).toBe(74.8);
    expect(summarizeCosts([booking], 20, [extra], {}, 5).spent).toBe(10.3);
  });

  it('converts at the quoted USD rate and identifies currencies without rates', () => {
    const costs = summarizeCosts([{...booking, currency:'CAD'}, {...booking, currency:'EUR'}], 30, [], {CAD:1.2});
    expect(costs.paid).toBe(8.5);
    expect(costs.missing.map(b => b.currency)).toEqual(['EUR']);
  });
});
