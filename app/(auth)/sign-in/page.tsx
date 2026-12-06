import { t } from '@contracts/i18n';
import { safeNext } from '@contracts/routes';
import { noIndexRobots } from '@contracts/seo';
import { SignInPage } from '@pages/sign-in';
import { redirectIfSignedIn } from '@server/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: t.meta.titles.signIn, robots: noIndexRobots };

export default async function SignInRoute({ searchParams }: PageProps<'/sign-in'>) {
  const params = await searchParams;
  const next = safeNext(params.next);
  await redirectIfSignedIn(next);
  return <SignInPage next={next} resetDone={params.reset === '1'} />;
}
