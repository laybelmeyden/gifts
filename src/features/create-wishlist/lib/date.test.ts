import { describe, expect, it } from 'vitest';
import {
  calendarCells,
  formatDateParts,
  fromIsoDate,
  maskDate,
  parseDateParts,
  sameDate,
  shiftMonth,
  toIsoDate,
} from './date';

describe('maskDate', () => {
  it('keeps digits and inserts dots', () => {
    expect(maskDate('24102026')).toBe('24.10.2026');
    expect(maskDate('24.10.2026')).toBe('24.10.2026');
    expect(maskDate('abc')).toBe('');
  });

  it('cuts extra digits', () => {
    expect(maskDate('2410202699')).toBe('24.10.2026');
  });
});

describe('toIsoDate / fromIsoDate', () => {
  it('converts a complete date both ways', () => {
    expect(toIsoDate('24.10.2026')).toBe('2026-10-24');
    expect(fromIsoDate('2026-10-24')).toBe('24.10.2026');
  });

  it('returns null until the date is complete', () => {
    expect(toIsoDate('24.10')).toBeNull();
    expect(fromIsoDate('oops')).toBe('');
  });
});

describe('parseDateParts', () => {
  it('accepts a real calendar day', () => {
    expect(parseDateParts('29.02.2024')).toEqual({ year: 2024, month: 1, day: 29 });
  });

  it('rejects impossible days', () => {
    expect(parseDateParts('31.02.2026')).toBeNull();
    expect(parseDateParts('29.02.2025')).toBeNull();
    expect(parseDateParts('24.10')).toBeNull();
  });
});

describe('calendarCells', () => {
  it('builds a Monday-first 42-cell grid', () => {
    const cells = calendarCells(2026, 10);
    expect(cells).toHaveLength(42);
    expect(cells[0]).toEqual({ year: 2026, month: 9, day: 26, inMonth: false });
    expect(cells.find((cell) => cell.day === 1 && cell.inMonth)).toEqual({
      year: 2026,
      month: 10,
      day: 1,
      inMonth: true,
    });
  });
});

describe('shiftMonth / sameDate / formatDateParts', () => {
  it('wraps December into the next year', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });

  it('compares and formats parts', () => {
    const a = { year: 2026, month: 9, day: 24 };
    expect(sameDate(a, a)).toBe(true);
    expect(sameDate(null, a)).toBe(false);
    expect(formatDateParts(a)).toBe('24.10.2026');
  });
});
