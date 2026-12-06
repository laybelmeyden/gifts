import { yearFromShort } from '@contracts/profile';

/** Оставляет только цифры и расставляет точки: `24102026` → `24.10.2026`. */
export function maskDate(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('.');
}

/** Маска дня рождения: `150396` → `15.03.96`. */
export function maskShortDate(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 6);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('.');
}

/** `15.03.96` → `15.03.1996` для календаря; без года берёт текущий. */
export function fromShortDate(value: string, nowYear = new Date().getFullYear()) {
  const short = /^(\d{2})\.(\d{2})\.(\d{2})$/.exec(value);
  if (short) return `${short[1]}.${short[2]}.${yearFromShort(Number(short[3]), nowYear)}`;
  const dayMonth = /^(\d{2})\.(\d{2})$/.exec(value);
  if (dayMonth) return `${dayMonth[1]}.${dayMonth[2]}.${nowYear}`;
  return value;
}

/** `15.03.1996` → `15.03.96`. */
export function toShortDate(value: string) {
  const parts = parseDateParts(value);
  if (!parts) return maskShortDate(value);
  return `${String(parts.day).padStart(2, '0')}.${String(parts.month + 1).padStart(2, '0')}.${String(parts.year).slice(-2)}`;
}

/** `24.10.2026` → `2026-10-24`; null, если дата введена не полностью. */
export function toIsoDate(value: string) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
}

export function fromIsoDate(value: string) {
  const [year, month, day] = value.split('-');
  return year && month && day ? `${day}.${month}.${year}` : '';
}

export type DateParts = { year: number; month: number; day: number };

/** Разбирает `дд.мм.гггг` в части; null, если такой даты нет в календаре. */
export function parseDateParts(value: string): DateParts | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return { year, month, day };
}

export function formatDateParts({ year, month, day }: DateParts) {
  return `${String(day).padStart(2, '0')}.${String(month + 1).padStart(2, '0')}.${year}`;
}

export function isoFromParts({ year, month, day }: DateParts) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function todayParts(): DateParts {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
}

export function sameDate(a: DateParts | null, b: DateParts) {
  return Boolean(a && a.year === b.year && a.month === b.month && a.day === b.day);
}

export type CalendarCell = DateParts & { inMonth: boolean };

/** Сетка из 42 дней, неделя начинается с понедельника. */
export function calendarCells(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1);
  const weekday = (first.getDay() + 6) % 7;
  const start = 1 - weekday;
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(year, month, start + index);
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
      inMonth: date.getMonth() === month,
    };
  });
}

export function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export const YEAR_GRID = 12;

export function yearGridStart(year: number) {
  return Math.floor(year / YEAR_GRID) * YEAR_GRID;
}

export function yearGrid(year: number) {
  const start = yearGridStart(year);
  return Array.from({ length: YEAR_GRID }, (_, index) => start + index);
}
