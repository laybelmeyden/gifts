import 'server-only';
import { sql } from 'drizzle-orm';
import { WISHLIST_ID_RE } from '../../contracts/friends';
import { db } from '../db';

export async function unfollowWishlist(userId: string, wishlistId: string): Promise<boolean> {
  if (!WISHLIST_ID_RE.test(wishlistId)) return false;
  const result = await db.execute<{ wishlistId: string }>(sql`
    delete from "wishlist_follows"
    where "user_id" = ${userId} and "wishlist_id" = ${wishlistId}
    returning "wishlist_id" as "wishlistId"
  `);
  return !!result.rows[0];
}
