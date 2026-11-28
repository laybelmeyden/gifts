import { describe, expect, it } from 'vitest';
import { ruPlural } from './plural';

const forms = ['подарок', 'подарка', 'подарков'] as const;

describe('ruPlural', () => {
  it('picks one / few / many', () => {
    expect(ruPlural(1, forms)).toBe('подарок');
    expect(ruPlural(2, forms)).toBe('подарка');
    expect(ruPlural(4, forms)).toBe('подарка');
    expect(ruPlural(5, forms)).toBe('подарков');
    expect(ruPlural(0, forms)).toBe('подарков');
  });

  it('uses many for 11–19', () => {
    expect(ruPlural(11, forms)).toBe('подарков');
    expect(ruPlural(12, forms)).toBe('подарков');
    expect(ruPlural(14, forms)).toBe('подарков');
  });

  it('returns to one/few after 20', () => {
    expect(ruPlural(21, forms)).toBe('подарок');
    expect(ruPlural(22, forms)).toBe('подарка');
    expect(ruPlural(111, forms)).toBe('подарков');
  });
});
