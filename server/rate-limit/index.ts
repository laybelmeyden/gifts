import 'server-only';
import { sql } from 'drizzle-orm';
import { t } from '../../contracts/i18n';
import { db } from '../db';

const HOUR = 60 * 60 * 1000;

export const RATE = {
  wishlists: { max: 20, windowMs: HOUR },
  gifts: { max: 60, windowMs: HOUR },
  reservations: { max: 30, windowMs: HOUR },
  profile: { max: 20, windowMs: HOUR },
  friends: { max: 40, windowMs: HOUR },
  admin: { max: 40, windowMs: HOUR },
} as const;

export type RateBucket = keyof typeof RATE;

async function takeSlot(userId: string, bucket: RateBucket): Promise<{ ok: true } | { ok: false; retryAfter: number }> {
  const { max, windowMs } = RATE[bucket];
  const key = `app:${bucket}:${userId}`;
  const now = Date.now();
  const result = await db.execute<{ count: number }>(sql`
    insert into "rate_limit" ("id", "key", "count", "last_request")
    values (${key}, ${key}, 1, ${now})
    on conflict ("key") do update set
      "count" = case
        when ${now} - "rate_limit"."last_request" > ${windowMs} then 1
        else "rate_limit"."count" + 1
      end,
      "last_request" = case
        when ${now} - "rate_limit"."last_request" > ${windowMs} then ${now}
        else "rate_limit"."last_request"
      end
    returning "count"
  `);
  const count = result.rows[0]?.count ?? max + 1;
  if (count <= max) return { ok: true };
  return { ok: false, retryAfter: Math.ceil(windowMs / 1000) };
}

/** `null` — можно продолжать; иначе готовый 429. */
export async function limitUser(userId: string, bucket: RateBucket): Promise<Response | null> {
  const slot = await takeSlot(userId, bucket);
  if (slot.ok) return null;
  return Response.json(
    { error: { code: 'rate_limit', message: t.api.rateLimited } },
    { status: 429, headers: { 'Retry-After': String(slot.retryAfter) } },
  );
}
