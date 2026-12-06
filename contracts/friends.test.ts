import { describe, expect, it } from 'vitest';
import {
  FRIENDS_NAME_FILTER_MIN,
  followWishlistSchema,
  uniqueOwners,
  wishlistIdFromShareUrl,
  type FollowedWishlist,
} from './friends';

const id = '6b7c372c-67aa-4b9a-accf-82c9370f0897';

describe('wishlistIdFromShareUrl', () => {
  it('reads a uuid and a share path', () => {
    expect(wishlistIdFromShareUrl(id)).toBe(id);
    expect(wishlistIdFromShareUrl(`https://pixelgifts.ru/w/${id}`)).toBe(id);
    expect(wishlistIdFromShareUrl(`http://localhost:3000/w/${id}`)).toBe(id);
    expect(wishlistIdFromShareUrl(`localhost:3000/w/${id}`)).toBe(id);
    expect(wishlistIdFromShareUrl(`/w/${id}`)).toBe(id);
    expect(wishlistIdFromShareUrl(`https://pixelgifts.ru/w/${id}/gift-id`)).toBe(id);
    expect(wishlistIdFromShareUrl(`  https://pixelgifts.ru/w/${id}?ref=1  `)).toBe(id);
  });

  it('rejects owner paths and junk', () => {
    expect(wishlistIdFromShareUrl(`https://pixelgifts.ru/list/${id}`)).toBeNull();
    expect(wishlistIdFromShareUrl('https://example.com/w/not-a-uuid')).toBeNull();
    expect(wishlistIdFromShareUrl('')).toBeNull();
    expect(wishlistIdFromShareUrl('просто текст')).toBeNull();
  });
});

describe('followWishlistSchema', () => {
  it('accepts a share link and rejects an empty value', () => {
    expect(followWishlistSchema.safeParse({ url: `https://pixelgifts.ru/w/${id}` }).success).toBe(true);
    expect(followWishlistSchema.safeParse({ url: '' }).success).toBe(false);
    expect(followWishlistSchema.safeParse({ url: 'https://pixelgifts.ru/list' }).success).toBe(false);
  });
});

function followed(ownerId: string, name: string, listId: string): FollowedWishlist {
  return {
    id: listId,
    title: 'список',
    occasion: 'just',
    date: null,
    daysLeft: null,
    ownerId,
    ownerName: name,
    giftCount: 0,
  };
}

describe('uniqueOwners', () => {
  it('groups by owner, counts lists and sorts by name', () => {
    expect(uniqueOwners([followed('b', 'Яна', '1'), followed('a', 'Аня', '2'), followed('a', 'Аня', '3')])).toEqual([
      { id: 'a', name: 'Аня', count: 2 },
      { id: 'b', name: 'Яна', count: 1 },
    ]);
  });

  it('needs four unique people before the name filter', () => {
    const three = uniqueOwners([followed('a', 'Аня', '1'), followed('b', 'Боря', '2'), followed('c', 'Вика', '3')]);
    const four = uniqueOwners([
      ...three.map((owner) => followed(owner.id, owner.name, owner.id)),
      followed('d', 'Дима', '4'),
    ]);
    expect(three.length).toBeLessThan(FRIENDS_NAME_FILTER_MIN);
    expect(four.length).toBeGreaterThanOrEqual(FRIENDS_NAME_FILTER_MIN);
  });
});
