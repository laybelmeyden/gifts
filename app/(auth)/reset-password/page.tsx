import { t } from '@contracts/i18n';
import { noIndexRobots } from '@contracts/seo';
import { ResetPasswordPage } from '@pages/reset-password';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: t.meta.titles.resetPassword, robots: noIndexRobots };

export default async function ResetPasswordRoute({ searchParams }: PageProps<'/reset-password'>) {
  const params = await searchParams;
  const error = typeof params.error === 'string' ? params.error : '';
  const token = error ? null : typeof params.token === 'string' && params.token ? params.token : null;
  return <ResetPasswordPage token={token} />;
}
