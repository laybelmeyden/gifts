import 'server-only';
import { and, eq } from 'drizzle-orm';
import { t } from '../../contracts/i18n';
import { updateWishlistSchema } from '../../contracts/wishlist';
import { db } from '../db';
import { wishlists } from '../db/schema';

export type UpdateWishlistResult =
  { ok: true } | { ok: false; status: number; code: string; message: string; fields?: Partial<Record<string, string>> };

export async function updateWishlist(
  ownerId: string,
  wishlistId: string,
  input: unknown,
): Promise<UpdateWishlistResult> {
  const parsed = updateWishlistSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Partial<Record<string, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? '');
      if (field && !fields[field]) fields[field] = issue.message;
    }
    return { ok: false, status: 400, code: 'validation', message: t.api.checkFields, fields };
  }

  const list = parsed.data;
  const saved = await db
    .update(wishlists)
    .set({
      title: list.title,
      occasion: list.occasion,
      cover: list.cover,
      imageUrl: list.photoUrl || null,
      eventDate: list.date || null,
      visibility: list.visibility,
    })
    .where(and(eq(wishlists.id, wishlistId), eq(wishlists.ownerId, ownerId)))
    .returning({ id: wishlists.id });

  if (!saved[0]) return { ok: false, status: 404, code: 'not_found', message: t.api.notFound };
  return { ok: true };
}
