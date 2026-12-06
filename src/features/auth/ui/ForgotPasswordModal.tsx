'use client';

import { emailSchema } from '@contracts/auth';
import { t } from '@contracts/i18n';
import { routes } from '@shared/config';
import { authClient } from '@shared/api';
import { Button, Input, Modal, useModal, useToast } from '@shared/ui';
import { useState, type FormEvent } from 'react';
import { authErrorMessage, NETWORK_ERROR_MESSAGE } from '../model/auth-errors';
import styles from './ForgotPasswordModal.module.css';

export const FORGOT_PASSWORD_MODAL = 'forgot-password';

export function ForgotPasswordModal() {
  return (
    <Modal name={FORGOT_PASSWORD_MODAL} title={t.auth.forgot.title}>
      <ForgotPasswordForm />
    </Modal>
  );
}

function ForgotPasswordForm() {
  const { closeModal } = useModal();
  const showToast = useToast();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(new FormData(event.currentTarget).get('email') ?? '');
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setPending(true);
    try {
      const { error: authError } = await authClient.requestPasswordReset({
        email: parsed.data,
        redirectTo: routes.resetPassword,
      });
      if (authError) {
        setError(authErrorMessage(authError));
        setPending(false);
        return;
      }
    } catch {
      setError(NETWORK_ERROR_MESSAGE);
      setPending(false);
      return;
    }
    closeModal();
    showToast(t.auth.forgot.sent);
  }

  return (
    <form className={styles.form} onSubmit={(event) => void handleSubmit(event)} noValidate>
      <p className={styles.lead}>{t.auth.forgot.lead}</p>
      <Input
        label={t.fields.email}
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder={t.fields.emailPlaceholder}
        autoFocus
        required
        error={error}
      />
      <Button type="submit" block loading={pending}>
        <PlaneIcon />
        {t.auth.forgot.submit}
      </Button>
    </form>
  );
}

function PlaneIcon() {
  return (
    <svg className={styles.plane} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M15 1 1 7.5l5 1.8L15 1 7.6 10.6 8 15l2.6-3.4L14 14z" fill="currentColor" />
    </svg>
  );
}
