import { describe, expect, it } from 'vitest';
import { formatHandleLevel, nickFromName } from './handle';

describe('nickFromName', () => {
  it('transliterates the first word', () => {
    expect(nickFromName('Лиза')).toBe('liza');
    expect(nickFromName('  Анна Петрова ')).toBe('anna');
  });

  it('keeps latin letters and digits', () => {
    expect(nickFromName('John')).toBe('john');
    expect(nickFromName('User2')).toBe('user2');
  });

  it('falls back to user when nothing usable remains', () => {
    expect(nickFromName('!!!')).toBe('user');
    expect(nickFromName('')).toBe('user');
  });
});

describe('formatHandleLevel', () => {
  it('renders the handle and level', () => {
    expect(formatHandleLevel('liza', 3)).toBe('@liza · LV 3');
  });
});
