import { describe, expect, it } from 'vitest';
import { eventsOnDay, firstName, upcomingEvents } from './calendar';

describe('firstName', () => {
  it('takes the first word', () => {
    expect(firstName('Катя Морозова')).toBe('Катя');
    expect(firstName('  Аня  ')).toBe('Аня');
    expect(firstName('')).toBe('♥');
  });
});

describe('eventsOnDay', () => {
  it('keeps items with that iso date', () => {
    const items = [
      { id: 'a', date: '2026-12-25' },
      { id: 'b', date: null },
      { id: 'c', date: '2026-12-31' },
      { id: 'd', date: '2026-12-25' },
    ];
    expect(eventsOnDay(items, '2026-12-25').map((item) => item.id)).toEqual(['a', 'd']);
  });
});

describe('upcomingEvents', () => {
  it('drops past and undated, then sorts by days left', () => {
    const items = [
      { id: 'past', date: '2026-01-01', daysLeft: -3 },
      { id: 'none', date: null, daysLeft: null },
      { id: 'later', date: '2026-12-31', daysLeft: 25 },
      { id: 'soon', date: '2026-12-25', daysLeft: 19 },
      { id: 'today', date: '2026-12-06', daysLeft: 0 },
    ];
    expect(upcomingEvents(items).map((item) => item.id)).toEqual(['today', 'soon', 'later']);
  });
});
