import { describe, expect, it } from 'vitest';
import { t } from '@contracts/i18n';
import { bookingLabel } from './booking-label';

describe('bookingLabel', () => {
  it('shows the giver name', () => {
    expect(bookingLabel({ name: 'Анна' })).toBe(t.gift.bookedBy('Анна'));
  });

  it('hides the name when the booking is anonymous', () => {
    expect(bookingLabel({ name: null })).toBe(t.gift.bookedAnonymous);
  });
});
