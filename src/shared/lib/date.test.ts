import { describe, expect, it } from 'vitest';
import { yearFromShort } from '@contracts/profile';
import {
  calendarCells,
  formatDateParts,
  fromIsoDate,
  fromShortDate,
  isoFromParts,
  maskDate,
  maskShortDate,
  parseDateParts,
  sameDate,
  shiftMonth,
  toIsoDate,
  toShortDate,
  yearGrid,
  yearGridStart,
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

describe('maskShortDate', () => {
  it('masks a birthday as dd.mm.yy', () => {
    expect(maskShortDate('150396')).toBe('15.03.96');
    expect(maskShortDate('15.03.96')).toBe('15.03.96');
    expect(maskShortDate('15039699')).toBe('15.03.96');
  });
});

describe('short year', () => {
  it('picks the century from the last 100 years', () => {
    expect(yearFromShort(24, 2026)).toBe(2024);
    expect(yearFromShort(26, 2026)).toBe(2026);
    expect(yearFromShort(27, 2026)).toBe(1927);
    expect(yearFromShort(96, 2026)).toBe(1996);
  });

  it('converts between the calendar date and the short mask', () => {
    expect(fromShortDate('15.03.96', 2026)).toBe('15.03.1996');
    expect(fromShortDate('15.03', 2026)).toBe('15.03.2026');
    expect(toShortDate('15.03.1996')).toBe('15.03.96');
    expect(toShortDate('06.12.2000')).toBe('06.12.00');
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

describe('yearGrid', () => {
  it('builds a 12-year block that contains the year', () => {
    expect(yearGrid(2026)).toEqual([2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027]);
    expect(yearGridStart(2016)).toBe(2016);
    expect(yearGridStart(2015)).toBe(2004);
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
    expect(isoFromParts(a)).toBe('2026-10-24');
  });
});
