import 'server-only';
import { sql } from 'drizzle-orm';
import { asShowBookings } from '../../contracts/gift';
import type { ProfileFields } from '../../contracts/profile';
import { db } from '../db';

export async function getUserProfile(userId: string): Promise<ProfileFields | null> {
  const result = await db.execute<ProfileFields>(
    sql`select "name", "email", "handle", "birthday", "show_bookings" as "showBookings", "mail_bookings" as "mailBookings" from "user" where "id" = ${userId} limit 1`,
  );
  const profile = result.rows[0];
  if (!profile) return null;
  return {
    ...profile,
    showBookings: asShowBookings(profile.showBookings),
    mailBookings: asShowBookings(profile.mailBookings),
  };
}
