'use client';

import { passwordSchema } from '@contracts/auth';
import { t } from '@contracts/i18n';
import { authClient } from '@shared/api';
import { routes } from '@shared/config';
import { Button, PasswordInput } from '@shared/ui';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authErrorMessage, NETWORK_ERROR_MESSAGE } from '../model/auth-errors';
import styles from './AuthPanel.module.css';

const text = t.auth.reset;

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    const parsed = passwordSchema.safeParse(new FormData(event.currentTarget).get('password') ?? '');
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setPending(true);
    try {
      const { error: authError } = await authClient.resetPassword({
        newPassword: parsed.data,
        token,
      });
      if (authError) {
        setFormError(authErrorMessage(authError));
        setPending(false);
        return;
      }
    } catch {
      setFormError(NETWORK_ERROR_MESSAGE);
      setPending(false);
      return;
    }
    router.replace(`${routes.signIn}?reset=1`);
    router.refresh();
  }

  return (
    <form className={styles.form} onSubmit={(event) => void handleSubmit(event)} noValidate>
      <PasswordInput
        label={t.fields.password}
        name="password"
        autoComplete="new-password"
        placeholder={t.fields.passwordPlaceholder}
        autoFocus
        required
        error={error}
      />
      {formError && (
        <p className={styles.formError} role="alert">
          * {formError}
        </p>
      )}
      <Button type="submit" block loading={pending}>
        {text.submit}
      </Button>
    </form>
  );
}
