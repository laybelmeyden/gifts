import { describe, expect, it } from 'vitest';
import { RESERVATION_NAME_MAX, reserveGiftSchema, updateReservationSchema } from './reservation';

describe('reserveGiftSchema', () => {
  it('accepts a name and anonymous flag', () => {
    expect(reserveGiftSchema.safeParse({ name: 'Анна', anonymous: false }).success).toBe(true);
    expect(reserveGiftSchema.safeParse({ name: '  Аня  ', anonymous: true }).success).toBe(true);
  });

  it('requires a name', () => {
    expect(reserveGiftSchema.safeParse({ name: '  ', anonymous: false }).success).toBe(false);
    expect(reserveGiftSchema.safeParse({ name: 'я'.repeat(RESERVATION_NAME_MAX + 1), anonymous: false }).success).toBe(
      false,
    );
  });
});

describe('updateReservationSchema', () => {
  it('accepts purchased', () => {
    expect(updateReservationSchema.safeParse({ purchased: true }).success).toBe(true);
    expect(updateReservationSchema.safeParse({}).success).toBe(false);
  });
});
