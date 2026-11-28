import { describe, expect, it } from 'vitest';
import { shopName } from './shop-name';

describe('shopName', () => {
  it('strips www and returns the host', () => {
    expect(shopName('https://www.ozon.ru/product/pled-1')).toBe('ozon.ru');
    expect(shopName('https://wildberries.ru/catalog/1/detail.aspx')).toBe('wildberries.ru');
  });

  it('returns null for empty or invalid urls', () => {
    expect(shopName(null)).toBeNull();
    expect(shopName('не ссылка')).toBeNull();
  });
});
