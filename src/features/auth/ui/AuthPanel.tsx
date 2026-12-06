'use client';

import { signInSchema, signUpSchema, type SignInInput, type SignUpInput } from '@contracts/auth';
import { t } from '@contracts/i18n';
import { authClient } from '@shared/api';
import { routes, withNext } from '@shared/config';
import { fieldErrors, type FieldErrors } from '@shared/lib';
import { Button, ButtonLink, Input, PasswordInput, useModal, useToast } from '@shared/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { authErrorMessage, NETWORK_ERROR_MESSAGE } from '../model/auth-errors';
import { FORGOT_PASSWORD_MODAL, ForgotPasswordModal } from './ForgotPasswordModal';
import { AuthScreen } from './AuthScreen';
import styles from './AuthPanel.module.css';

type Mode = 'sign-in' | 'sign-up';

const copy = {
  'sign-in': t.auth.signIn,
  'sign-up': t.auth.signUp,
};

type AuthPanelProps = {
  mode: Mode;
  art: ReactNode;
  next?: string | null;
  resetDone?: boolean;
};

export function AuthPanel({ mode, art, next = null, resetDone = false }: AuthPanelProps) {
  const text = copy[mode];
  const isSignUp = mode === 'sign-up';
  const showToast = useToast();
  useEffect(() => {
    if (resetDone) showToast(t.auth.reset.done);
  }, [resetDone, showToast]);

  return (
    <AuthScreen art={art}>
      <ButtonLink variant="link" href={routes.home} className={styles.back}>
        <span className={styles.arrow} aria-hidden="true" />
        {t.common.toHome}
      </ButtonLink>
      <h1 className={styles.title}>{text.title}</h1>
      <p className={styles.subtitle}>{text.subtitle}</p>
      <div className={styles.tabs}>
        <Tab href={withNext(routes.signIn, next)} active={!isSignUp}>
          {t.auth.tabSignIn}
        </Tab>
        <Tab href={withNext(routes.signUp, next)} active={isSignUp}>
          {t.auth.tabSignUp}
        </Tab>
      </div>
      <AuthForm mode={mode} submitLabel={text.submit} next={next} />
      {!isSignUp && <ForgotPasswordModal />}
    </AuthScreen>
  );
}

function Tab({ href, active, children }: { href: string; active: boolean; children: string }) {
  return (
    <Link className={`px ${styles.tab} ${active ? styles.tabOn : ''}`} href={href}>
      {children}
    </Link>
  );
}

function AuthForm({ mode, submitLabel, next }: { mode: Mode; submitLabel: string; next: string | null }) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);
  const { openModal } = useModal();
  const isSignUp = mode === 'sign-up';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = parseAuth(isSignUp, data);
    if (!parsed.ok) {
      setErrors(parsed.fields);
      return;
    }
    setErrors({});
    setPending(true);

    try {
      const { error } =
        parsed.kind === 'sign-up'
          ? await authClient.signUp.email(parsed.input)
          : await authClient.signIn.email(parsed.input);
      if (error) {
        setFormError(authErrorMessage(error));
        setPending(false);
        return;
      }
    } catch {
      setFormError(NETWORK_ERROR_MESSAGE);
      setPending(false);
      return;
    }

    router.replace(next ?? routes.myList);
    router.refresh();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {isSignUp && (
        <Input
          label={t.auth.nameLabel}
          name="name"
          autoComplete="nickname"
          placeholder={t.auth.namePlaceholder}
          required
          error={errors.name}
        />
      )}
      <Input
        label={t.fields.email}
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder={t.fields.emailPlaceholder}
        required
        error={errors.email}
      />
      <PasswordInput
        label={t.fields.password}
        name="password"
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        placeholder={t.fields.passwordPlaceholder}
        required
        error={errors.password}
      />
      {!isSignUp && (
        <Button variant="link" className={styles.forgot} onClick={() => openModal(FORGOT_PASSWORD_MODAL)}>
          {t.auth.forgotPassword}
        </Button>
      )}
      {formError && (
        <p className={styles.formError} role="alert">
          * {formError}
        </p>
      )}
      <Button type="submit" block loading={pending}>
        {submitLabel}
      </Button>
      {isSignUp && (
        <p className={styles.note}>
          {t.auth.termsBefore}
          <Link href={routes.rules} className={styles.rules}>
            {t.auth.termsLink}
          </Link>
          {t.auth.termsAfter}
        </p>
      )}
    </form>
  );
}

type ParsedAuth =
  | { ok: false; fields: FieldErrors }
  | { ok: true; kind: 'sign-up'; input: SignUpInput }
  | { ok: true; kind: 'sign-in'; input: SignInInput };

function parseAuth(isSignUp: boolean, data: Record<string, FormDataEntryValue>): ParsedAuth {
  if (isSignUp) {
    const parsed = signUpSchema.safeParse(data);
    if (!parsed.success) return { ok: false, fields: fieldErrors(parsed.error) };
    return { ok: true, kind: 'sign-up', input: parsed.data };
  }
  const parsed = signInSchema.safeParse(data);
  if (!parsed.success) return { ok: false, fields: fieldErrors(parsed.error) };
  return { ok: true, kind: 'sign-in', input: parsed.data };
}
