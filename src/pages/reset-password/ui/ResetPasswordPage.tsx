import { t } from '@contracts/i18n';
import { AuthBack, AuthHeading, AuthScreen, ResetPasswordForm } from '@features/auth';
import { routes } from '@shared/config';
import { HeroScene } from '@widgets/hero-scene';

const text = t.auth.reset;

type ResetPasswordPageProps = {
  token: string | null;
};

export function ResetPasswordPage({ token }: ResetPasswordPageProps) {
  return (
    <AuthScreen art={<HeroScene quote />}>
      <AuthBack href={routes.signIn} label={t.auth.tabSignIn} />
      <AuthHeading title={text.title} lead={token ? text.subtitle : text.invalid} />
      {token ? <ResetPasswordForm token={token} /> : null}
    </AuthScreen>
  );
}
