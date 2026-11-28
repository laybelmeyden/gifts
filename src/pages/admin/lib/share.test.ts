import { describe, expect, it } from 'vitest';
import { barShare } from './share';

describe('barShare', () => {
  it('returns 0 when there is nothing to chart', () => {
    expect(barShare(0, 10)).toBe(0);
    expect(barShare(3, 0)).toBe(0);
  });

  it('keeps a tiny slice visible', () => {
    expect(barShare(1, 200)).toBe(6);
  });

  it('caps a full share at 100', () => {
    expect(barShare(10, 10)).toBe(100);
    expect(barShare(3, 10)).toBe(30);
  });
});
