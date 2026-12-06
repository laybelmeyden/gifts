import { describe, expect, it } from 'vitest';
import { birthdaySchema, handleSchema, updateProfileSchema } from './profile';

describe('handleSchema', () => {
  it('accepts a latin handle starting with a letter', () => {
    const parsed = handleSchema.safeParse('Liza_2');
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data).toBe('liza_2');
  });

  it('rejects reserved and malformed handles', () => {
    expect(handleSchema.safeParse('admin').success).toBe(false);
    expect(handleSchema.safeParse('1liza').success).toBe(false);
    expect(handleSchema.safeParse('лиза').success).toBe(false);
    expect(handleSchema.safeParse('a').success).toBe(false);
  });
});

describe('birthdaySchema', () => {
  it('allows empty and a real day-month', () => {
    expect(birthdaySchema.safeParse('').success).toBe(true);
    expect(birthdaySchema.safeParse('29.02').success).toBe(true);
    expect(birthdaySchema.safeParse('31.01').success).toBe(true);
  });

  it('accepts a short year when the day exists', () => {
    expect(birthdaySchema.safeParse('15.03.96').success).toBe(true);
    expect(birthdaySchema.safeParse('29.02.24').success).toBe(true);
  });

  it('rejects impossible dates', () => {
    expect(birthdaySchema.safeParse('31.02').success).toBe(false);
    expect(birthdaySchema.safeParse('00.01').success).toBe(false);
    expect(birthdaySchema.safeParse('1.1').success).toBe(false);
    expect(birthdaySchema.safeParse('31.02.24').success).toBe(false);
    expect(birthdaySchema.safeParse('29.02.23').success).toBe(false);
  });
});

describe('updateProfileSchema', () => {
  it('accepts a full profile', () => {
    expect(
      updateProfileSchema.safeParse({
        name: 'Лиза',
        handle: 'liza',
        email: 'liza@example.com',
        birthday: '15.03',
        showBookings: true,
        mailBookings: true,
      }).success,
    ).toBe(true);
  });

  it('requires the bookings toggle', () => {
    expect(
      updateProfileSchema.safeParse({
        name: 'Лиза',
        handle: 'liza',
        email: 'liza@example.com',
        birthday: '15.03',
      }).success,
    ).toBe(false);
    expect(
      updateProfileSchema.safeParse({
        name: 'Лиза',
        handle: 'liza',
        email: 'liza@example.com',
        birthday: '',
        showBookings: false,
        mailBookings: false,
      }).success,
    ).toBe(true);
  });
});
