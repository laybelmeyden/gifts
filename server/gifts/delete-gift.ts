import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db } from '../db';
import { gifts } from '../db/schema';
import { loadGiftMail, sendGiftDeletedMail } from '../mail';

/** Возвращает false, если подарка нет или он чужой. */
export async function deleteGift(ownerId: string, giftId: string) {
  const ctx = await loadGiftMail(giftId);
  if (ctx && ctx.ownerId !== ownerId) return false;
  const deleted = await db
    .delete(gifts)
    .where(and(eq(gifts.id, giftId), eq(gifts.ownerId, ownerId)))
    .returning({ id: gifts.id });
  if (!deleted[0]) return false;
  if (ctx?.gifterEmail) await sendGiftDeletedMail(ctx);
  return true;
}
