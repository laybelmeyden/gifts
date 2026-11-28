import { describe, expect, it } from 'vitest';
import { formatPrice, priceValue } from './format-price';

describe('formatPrice', () => {
  it('adds grouping and ₽ to a plain number', () => {
    expect(formatPrice('6490')).toBe('6 490 ₽');
  });

  it('keeps a comma fraction', () => {
    expect(formatPrice('6490,5')).toBe('6 490,5 ₽');
  });

  it('does not rewrite a value that already has currency', () => {
    expect(formatPrice('6 490 ₽')).toBe('6 490 ₽');
    expect(formatPrice('$12')).toBe('$12');
  });

  it('appends ₽ to free-form text', () => {
    expect(formatPrice('договорная')).toBe('договорная ₽');
  });
});

describe('priceValue', () => {
  it('reads the first number from a formatted price', () => {
    expect(priceValue('6 490 ₽')).toBe(6490);
    expect(priceValue('1 200,50')).toBe(1200.5);
  });

  it('returns null when there is no number', () => {
    expect(priceValue(null)).toBeNull();
    expect(priceValue('бесплатно')).toBeNull();
  });
});
