import 'server-only';
import { sql } from 'drizzle-orm';
import type { AdminStats, AdminUser } from '../../contracts/admin';
import { GIFT_CATEGORIES, GIFT_DESIRES } from '../../contracts/gift';
import { db } from '../db';

type Totals = {
  users: number;
  lists: number;
  gifts: number;
  free: number;
  booked: number;
  received: number;
};

function num(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export async function listUsers(): Promise<AdminUser[]> {
  const result = await db.execute<AdminUser>(sql`
    select
      u."id",
      u."name",
      u."email",
      u."handle",
      u."role",
      (select count(*)::int from "wishlists" w where w."owner_id" = u."id") as "listCount",
      (select count(*)::int from "gifts" g where g."owner_id" = u."id") as "giftCount"
    from "user" u
    order by u."created_at"
  `);
  return result.rows.map((row) => ({
    ...row,
    listCount: num(row.listCount),
    giftCount: num(row.giftCount),
  }));
}

export async function getAdminStats(): Promise<AdminStats> {
  const [totals, cats, desires] = await Promise.all([
    db.execute<Totals>(sql`
      select
        (select count(*)::int from "user") as users,
        (select count(*)::int from "wishlists") as lists,
        (select count(*)::int from "gifts") as gifts,
        (select count(*)::int from "gifts" g
          where g."received_at" is null
            and not exists (select 1 from "reservations" r where r."gift_id" = g."id")) as free,
        (select count(*)::int from "gifts" g
          where g."received_at" is null
            and exists (select 1 from "reservations" r where r."gift_id" = g."id")) as booked,
        (select count(*)::int from "gifts" where "received_at" is not null) as received
    `),
    db.execute<{ category: string; count: number }>(sql`
      select "category", count(*)::int as count from "gifts" group by "category"
    `),
    db.execute<{ desire: string; count: number }>(sql`
      select "desire", count(*)::int as count from "gifts" group by "desire"
    `),
  ]);

  const row = totals.rows[0];
  const catMap = new Map(cats.rows.map((item) => [item.category, num(item.count)]));
  const desireMap = new Map(desires.rows.map((item) => [item.desire, num(item.count)]));

  return {
    users: num(row?.users),
    lists: num(row?.lists),
    gifts: num(row?.gifts),
    free: num(row?.free),
    booked: num(row?.booked),
    received: num(row?.received),
    categories: GIFT_CATEGORIES.map((id) => ({ id, count: catMap.get(id) ?? 0 })),
    desires: GIFT_DESIRES.map((id) => ({ id, count: desireMap.get(id) ?? 0 })),
  };
}
