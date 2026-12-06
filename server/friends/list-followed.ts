import 'server-only';
import { sql } from 'drizzle-orm';
import type { FollowedWishlist } from '../../contracts/friends';
import { db } from '../db';

export async function listFollowedWishlists(userId: string): Promise<FollowedWishlist[]> {
  const result = await db.execute<FollowedWishlist>(sql`
    select
      w."id",
      w."title",
      w."occasion",
      to_char(w."event_date", 'YYYY-MM-DD') as "date",
      (w."event_date" - current_date) as "daysLeft",
      u."id" as "ownerId",
      u."name" as "ownerName",
      count(g."id")::int as "giftCount"
    from "wishlist_follows" f
    join "wishlists" w on w."id" = f."wishlist_id"
    join "user" u on u."id" = w."owner_id"
    left join "gifts" g on g."wishlist_id" = w."id"
    where f."user_id" = ${userId} and w."visibility" = 'link'
    group by w."id", u."id", u."name", f."created_at"
    order by w."event_date" nulls last, f."created_at" desc
  `);
  return result.rows;
}
