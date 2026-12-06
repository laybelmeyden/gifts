import 'server-only';
import { sql } from 'drizzle-orm';
import { followWishlistSchema, wishlistIdFromShareUrl } from '../../contracts/friends';
import { t } from '../../contracts/i18n';
import { db } from '../db';

export type FollowWishlistResult =
  { ok: true } | { ok: false; status: number; code: string; message: string; fields?: Partial<Record<string, string>> };

export async function followWishlist(userId: string, input: unknown): Promise<FollowWishlistResult> {
  const parsed = followWishlistSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      code: 'validation',
      message: t.api.checkFields,
      fields: { url: parsed.error.issues[0]?.message ?? t.friends.validation.url },
    };
  }

  const wishlistId = wishlistIdFromShareUrl(parsed.data.url);
  if (!wishlistId) {
    return {
      ok: false,
      status: 400,
      code: 'validation',
      message: t.api.checkFields,
      fields: { url: t.friends.validation.url },
    };
  }

  const lists = await db.execute<{ ownerId: string }>(sql`
    select w."owner_id" as "ownerId"
    from "wishlists" w
    where w."id" = ${wishlistId} and w."visibility" = 'link'
    limit 1
  `);
  const list = lists.rows[0];
  if (!list) {
    return { ok: false, status: 404, code: 'not_found', message: t.api.wishlistNotShared };
  }
  if (list.ownerId === userId) {
    return { ok: false, status: 400, code: 'own_wishlist', message: t.api.ownWishlist };
  }

  const saved = await db.execute<{ wishlistId: string }>(sql`
    insert into "wishlist_follows" ("user_id", "wishlist_id")
    values (${userId}, ${wishlistId})
    on conflict do nothing
    returning "wishlist_id" as "wishlistId"
  `);
  if (!saved.rows[0]) {
    return { ok: false, status: 409, code: 'already_following', message: t.api.alreadyFollowing };
  }
  return { ok: true };
}
