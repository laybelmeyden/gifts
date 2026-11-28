import { describe, expect, it } from 'vitest';
import { createGiftSchema, GIFT_TITLE_MAX, updateGiftSchema } from './gift';

const wishlistId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

function gift(overrides: Record<string, unknown> = {}) {
  return {
    wishlistId,
    productUrl: '',
    title: 'Плед',
    price: '6490',
    category: 'home',
    desire: 'want',
    comment: '',
    cover: 'gift',
    photo: '',
    ...overrides,
  };
}

describe('createGiftSchema', () => {
  it('accepts a valid gift and prefixes a bare product url', () => {
    const parsed = createGiftSchema.safeParse(gift({ productUrl: 'ozon.ru/product/1' }));
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.productUrl).toBe('https://ozon.ru/product/1');
    expect(parsed.data.title).toBe('Плед');
  });

  it('requires a title', () => {
    const parsed = createGiftSchema.safeParse(gift({ title: '  ' }));
    expect(parsed.success).toBe(false);
  });

  it('rejects a title that is too long', () => {
    const parsed = createGiftSchema.safeParse(gift({ title: 'п'.repeat(GIFT_TITLE_MAX + 1) }));
    expect(parsed.success).toBe(false);
  });

  it('accepts an http photo url and a png data url', () => {
    expect(createGiftSchema.safeParse(gift({ photo: 'cdn.example.com/a.png' })).success).toBe(true);
    expect(createGiftSchema.safeParse(gift({ photo: 'data:image/png;base64,abc' })).success).toBe(true);
  });

  it('rejects a non-image data url', () => {
    expect(createGiftSchema.safeParse(gift({ photo: 'data:image/gif;base64,abc' })).success).toBe(false);
  });
});

describe('updateGiftSchema', () => {
  it('requires at least one field', () => {
    expect(updateGiftSchema.safeParse({}).success).toBe(false);
    expect(updateGiftSchema.safeParse({ title: 'Новое' }).success).toBe(true);
  });
});
