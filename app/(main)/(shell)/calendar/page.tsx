import { t } from '@contracts/i18n';
import { CalendarPage } from '@pages/calendar';
import { requireUser } from '@server/auth';
import { listFollowedWishlists } from '@server/friends';
import { listWishlists } from '@server/wishlists';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: t.meta.titles.calendar };

export default async function CalendarRoute() {
  const user = await requireUser();
  const [friends, mine] = await Promise.all([listFollowedWishlists(user.id), listWishlists(user.id)]);
  return <CalendarPage name={user.name} friends={friends} mine={mine} />;
}
