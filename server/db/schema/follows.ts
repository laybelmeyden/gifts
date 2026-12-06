import { index, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { user } from './auth';
import { wishlists } from './wishlists';

export const wishlistFollows = pgTable(
  'wishlist_follows',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    wishlistId: uuid('wishlist_id')
      .notNull()
      .references(() => wishlists.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ name: 'wishlist_follows_user_id_wishlist_id_pk', columns: [table.userId, table.wishlistId] }),
    index('wishlist_follows_user_created_idx').on(table.userId, table.createdAt.desc()),
  ],
);
