import 'server-only';
import { sql } from 'drizzle-orm';
import { asShowBookings, ownerBookingFor, type OwnerGift } from '../../contracts/gift';
import type { SharedGift, SharedWishlist } from '../../contracts/reservation';
import type { WishlistDetail } from '../../contracts/wishlist';
import { db } from '../db';
import { giftStatus, ownerBooking } from '../reservations/gift-status';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const listColumns = sql`
  w."id",
  w."title",
  w."occasion",
  w."cover",
  w."image_url" as "imageUrl",
  to_char(w."event_date", 'YYYY-MM-DD') as "date",
  (w."event_date" - current_date) as "daysLeft"
`;

const giftColumns = sql`
  g."id",
  g."title",
  g."price",
  g."product_url" as "productUrl",
  g."category",
  g."desire",
  g."cover",
  g."image_url" as "imageUrl",
  g."received_at" is not null as "received"
`;

async function loadWishlist(wishlistId: string, ownerId: string | null): Promise<WishlistDetail | null> {
  if (!UUID.test(wishlistId)) return null;

  const lists = await db.execute<Omit<WishlistDetail, 'gifts'>>(sql`
    select
      ${listColumns},
      w."visibility",
      coalesce(u."show_bookings", true) as "showBookings",
      (select count(*)::int from "reservations" r join "gifts" g on g."id" = r."gift_id"
        where g."wishlist_id" = w."id") as "bookedCount"
    from "wishlists" w
    join "user" u on u."id" = w."owner_id"
    where w."id" = ${wishlistId} ${ownerId ? sql`and w."owner_id" = ${ownerId}` : sql``}
  `);
  const list = lists.rows[0];
  if (!list) return null;
  const showBookings = asShowBookings(list.showBookings);

  const gifts = await db.execute<OwnerGift>(sql`
    select ${giftColumns}, ${ownerBooking} as "booking"
    from "gifts" g
    left join "reservations" r on r."gift_id" = g."id"
    where g."wishlist_id" = ${wishlistId}
    order by g."created_at" desc
  `);
  return {
    ...list,
    showBookings,
    gifts: gifts.rows.map((gift) => ({
      ...gift,
      booking: ownerBookingFor(showBookings, gift.booking),
    })),
  };
}

export function getWishlist(ownerId: string, wishlistId: string): Promise<WishlistDetail | null> {
  return loadWishlist(wishlistId, ownerId);
}

/** Любой вишлист по id — только для админки (ролики, просмотр чужого списка). */
export function getWishlistById(wishlistId: string): Promise<WishlistDetail | null> {
  return loadWishlist(wishlistId, null);
}

/**
 * Вишлист по ссылке «Поделиться»: только если хозяин открыл его всем по ссылке.
 * `own` - смотрит сам хозяин, его уводим на обычную страницу вишлиста.
 */
export async function getSharedWishlist(
  wishlistId: string,
  viewerId: string | null,
): Promise<(SharedWishlist & { own: boolean; following: boolean }) | null> {
  if (!UUID.test(wishlistId)) return null;

  const lists = await db.execute<Omit<SharedWishlist, 'gifts'> & { own: boolean; following: boolean }>(sql`
    select
      ${listColumns},
      u."name" as "ownerName",
      coalesce(w."owner_id" = ${viewerId}, false) as "own",
      exists (
        select 1 from "wishlist_follows" f
        where f."user_id" = ${viewerId} and f."wishlist_id" = w."id"
      ) as "following"
    from "wishlists" w
    join "user" u on u."id" = w."owner_id"
    where w."id" = ${wishlistId} and w."visibility" = 'link'
  `);
  const list = lists.rows[0];
  if (!list) return null;

  const gifts = await db.execute<SharedGift>(sql`
    select ${giftColumns}, ${giftStatus(viewerId)} as "status"
    from "gifts" g
    left join "reservations" r on r."gift_id" = g."id"
    where g."wishlist_id" = ${wishlistId}
    order by g."created_at" desc
  `);
  return { ...list, following: list.following === true, gifts: gifts.rows };
}
