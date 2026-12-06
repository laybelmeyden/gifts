import { describe, expect, it } from 'vitest';
import { t } from '@contracts/i18n';
import { bookingLabel, ownerBookingNote } from './booking-label';

describe('bookingLabel', () => {
  it('shows the giver name', () => {
    expect(bookingLabel({ name: 'Анна' })).toBe(t.gift.bookedBy('Анна'));
  });

  it('hides the name when the booking is anonymous', () => {
    expect(bookingLabel({ name: null })).toBe(t.gift.bookedAnonymous);
  });
});

describe('ownerBookingNote', () => {
  it('keeps the empty hint when nobody booked', () => {
    expect(ownerBookingNote(null, false)).toBe(t.gift.hint);
  });

  it('shows who is giving after a booking', () => {
    expect(ownerBookingNote({ name: 'Анна' }, false)).toBe(t.gift.bookedBy('Анна'));
    expect(ownerBookingNote({ name: null }, false)).toBe(t.gift.bookedAnonymous);
  });

  it('hides the note when the gift is already received', () => {
    expect(ownerBookingNote({ name: 'Анна' }, true)).toBeNull();
  });
});
