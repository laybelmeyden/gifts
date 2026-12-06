import { z } from 'zod';
import { t } from './i18n';
import type { WishlistOccasion } from './wishlist';

export const WISHLIST_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function wishlistIdFromShareUrl(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  if (WISHLIST_ID_RE.test(raw)) return raw.toLowerCase();

  let pathname = raw;
  try {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
      pathname = new URL(raw).pathname;
    } else if (raw.startsWith('/')) {
      pathname = new URL(raw, 'https://pixelgifts.local').pathname;
    } else {
      pathname = new URL(`https://${raw}`).pathname;
    }
  } catch {
    return null;
  }

  const match = pathname.match(/\/w\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/|$)/i);
  return match ? match[1].toLowerCase() : null;
}

export const followWishlistSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, t.friends.validation.url)
    .refine((value) => wishlistIdFromShareUrl(value) !== null, t.friends.validation.url),
});

export type FollowWishlistInput = z.input<typeof followWishlistSchema>;

export type FollowedWishlist = {
  id: string;
  title: string;
  occasion: WishlistOccasion;
  date: string | null;
  daysLeft: number | null;
  ownerId: string;
  ownerName: string;
  giftCount: number;
};

export type FriendOwner = {
  id: string;
  name: string;
  count: number;
};

export const FRIENDS_NAME_FILTER_MIN = 4;

export function uniqueOwners(lists: FollowedWishlist[]): FriendOwner[] {
  const byId = new Map<string, FriendOwner>();
  for (const list of lists) {
    const current = byId.get(list.ownerId);
    if (current) {
      current.count += 1;
      continue;
    }
    byId.set(list.ownerId, { id: list.ownerId, name: list.ownerName, count: 1 });
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
}
