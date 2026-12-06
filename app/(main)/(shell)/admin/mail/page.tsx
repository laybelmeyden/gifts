import { siteUrl } from '@app/site-url';
import { t } from '@contracts/i18n';
import { MailPreviewPage } from '@pages/admin-mail';
import { requireAdmin } from '@server/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: t.meta.titles.mail };

export default async function AdminMailRoute() {
  await requireAdmin();
  return <MailPreviewPage origin={siteUrl()} />;
}
