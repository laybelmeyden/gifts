import 'server-only';
import { eq, sql } from 'drizzle-orm';
import { asShowBookings } from '../../contracts/gift';
import { formatMailDate, mailVars } from '../../contracts/mail';
import { routes } from '../../contracts/routes';
import { db } from '../db';
import { reservations } from '../db/schema';
import { trySendKindMail } from './send-kind';

export type GiftMailContext = {
  giftId: string;
  giftTitle: string;
  wishlistId: string;
  listTitle: string;
  eventDate: string | null;
  received: boolean;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  mailBookings: boolean;
  gifterEmail: string | null;
  gifterName: string | null;
  anonymous: boolean;
};

export async function loadGiftMail(giftId: string): Promise<GiftMailContext | null> {
  const found = await db.execute<GiftMailContext>(sql`
    select
      g."id" as "giftId",
      g."title" as "giftTitle",
      w."id" as "wishlistId",
      w."title" as "listTitle",
      w."event_date" as "eventDate",
      g."received_at" is not null as "received",
      owner."id" as "ownerId",
      owner."name" as "ownerName",
      owner."email" as "ownerEmail",
      coalesce(owner."mail_bookings", true) as "mailBookings",
      gifter."email" as "gifterEmail",
      r."name" as "gifterName",
      coalesce(r."anonymous", true) as "anonymous"
    from "gifts" g
    join "wishlists" w on w."id" = g."wishlist_id"
    join "user" owner on owner."id" = w."owner_id"
    left join "reservations" r on r."gift_id" = g."id"
    left join "user" gifter on gifter."id" = r."user_id"
    where g."id" = ${giftId}
    limit 1
  `);
  const row = found.rows[0];
  if (!row) return null;
  return {
    ...row,
    mailBookings: asShowBookings(row.mailBookings),
    received: asShowBookings(row.received),
  };
}

function varsFrom(ctx: GiftMailContext, actionPath: string) {
  return mailVars({
    giftTitle: ctx.giftTitle,
    ownerName: ctx.ownerName,
    listTitle: ctx.listTitle,
    eventDate: formatMailDate(ctx.eventDate),
    gifterName: ctx.gifterName ?? '',
    anonymous: ctx.anonymous,
    actionPath,
  });
}

export async function notifyReserved(giftId: string) {
  const ctx = await loadGiftMail(giftId);
  if (!ctx?.gifterEmail) return;
  await trySendKindMail('bookedGifter', ctx.gifterEmail, varsFrom(ctx, routes.giving));
  if (!ctx.mailBookings) return;
  await trySendKindMail('bookedOwner', ctx.ownerEmail, varsFrom(ctx, routes.wishlist(ctx.wishlistId)));
}

export async function sendGiftDeletedMail(ctx: GiftMailContext) {
  if (!ctx.gifterEmail) return;
  await trySendKindMail('deleted', ctx.gifterEmail, varsFrom(ctx, routes.sharedWishlist(ctx.wishlistId)));
}

export async function sendGiftReceivedMail(ctx: GiftMailContext) {
  if (ctx.received || !ctx.gifterEmail) return;
  await trySendKindMail('received', ctx.gifterEmail, varsFrom(ctx, routes.giving));
}

type RemindRow = {
  giftId: string;
  giftTitle: string;
  listTitle: string;
  eventDate: string | null;
  ownerName: string;
  gifterEmail: string;
};

export async function sendDueReminders() {
  const due = await db.execute<RemindRow>(sql`
    select
      g."id" as "giftId",
      g."title" as "giftTitle",
      w."title" as "listTitle",
      w."event_date" as "eventDate",
      owner."name" as "ownerName",
      gifter."email" as "gifterEmail"
    from "reservations" r
    join "gifts" g on g."id" = r."gift_id"
    join "wishlists" w on w."id" = g."wishlist_id"
    join "user" owner on owner."id" = w."owner_id"
    join "user" gifter on gifter."id" = r."user_id"
    where g."received_at" is null
      and r."reminded_at" is null
      and w."event_date" = ((timezone('Europe/Moscow', now()))::date + interval '3 days')::date
  `);

  let sent = 0;
  for (const row of due.rows) {
    await trySendKindMail(
      'remind',
      row.gifterEmail,
      mailVars({
        giftTitle: row.giftTitle,
        ownerName: row.ownerName,
        listTitle: row.listTitle,
        eventDate: formatMailDate(row.eventDate),
        actionPath: routes.giving,
      }),
    );
    await db.update(reservations).set({ remindedAt: new Date() }).where(eq(reservations.giftId, row.giftId));
    sent += 1;
  }
  return sent;
}
