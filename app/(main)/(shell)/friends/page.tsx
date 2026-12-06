import { t } from '@contracts/i18n';
import { FriendsPage } from '@pages/friends';
import { requireUser } from '@server/auth';
import { listFollowedWishlists } from '@server/friends';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: t.meta.titles.friends };

export default async function FriendsRoute() {
  const user = await requireUser();
  const lists = await listFollowedWishlists(user.id);
  return <FriendsPage lists={lists} />;
}
