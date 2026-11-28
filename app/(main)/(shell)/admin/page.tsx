import { t } from '@contracts/i18n';
import { AdminPage } from '@pages/admin';
import { getAdminStats, listUsers } from '@server/admin';
import { requireAdmin } from '@server/auth';
import { getHiddenNav } from '@server/settings';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: t.meta.titles.admin };

export default async function AdminRoute() {
  await requireAdmin();
  const [users, stats, hiddenNav] = await Promise.all([listUsers(), getAdminStats(), getHiddenNav()]);
  return <AdminPage users={users} stats={stats} hiddenNav={hiddenNav} />;
}
