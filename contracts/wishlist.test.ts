import { describe, expect, it } from 'vitest';
import { createWishlistSchema, OCCASION_COVERS, updateWishlistSchema, WISHLIST_TITLE_MAX } from './wishlist';

function list(overrides: Record<string, unknown> = {}) {
  return {
    title: 'День рождения',
    occasion: 'birthday',
    date: '',
    cover: OCCASION_COVERS.birthday,
    photoUrl: '',
    visibility: 'link',
    ...overrides,
  };
}

describe('createWishlistSchema', () => {
  it('accepts an empty date and prefixes a photo url', () => {
    const parsed = createWishlistSchema.safeParse(list({ photoUrl: 'example.com/cover.png' }));
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.photoUrl).toBe('https://example.com/cover.png');
    expect(parsed.data.date).toBe('');
  });

  it('accepts an iso date and rejects a calendar-impossible one', () => {
    expect(createWishlistSchema.safeParse(list({ date: '2026-10-24' })).success).toBe(true);
    expect(createWishlistSchema.safeParse(list({ date: '2026-02-31' })).success).toBe(false);
    expect(createWishlistSchema.safeParse(list({ date: '24.10.2026' })).success).toBe(false);
  });

  it('requires a title', () => {
    expect(createWishlistSchema.safeParse(list({ title: '' })).success).toBe(false);
    expect(createWishlistSchema.safeParse(list({ title: 'т'.repeat(WISHLIST_TITLE_MAX + 1) })).success).toBe(false);
  });
});

describe('updateWishlistSchema', () => {
  it('accepts the same payload as create', () => {
    expect(updateWishlistSchema.safeParse(list({ date: '2026-12-06', title: 'Новый год' })).success).toBe(true);
  });
});
