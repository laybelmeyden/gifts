'use client';

import { followWishlistSchema } from '@contracts/friends';
import { t } from '@contracts/i18n';
import { ApiError } from '@shared/api';
import { fieldErrors, type FieldErrors } from '@shared/lib';
import { Button, useToast } from '@shared/ui';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { followWishlist } from '../api/follow-wishlist';
import styles from './FollowForm.module.css';

const text = t.friends;

export function FollowForm() {
  const router = useRouter();
  const showToast = useToast();
  const [url, setUrl] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = followWishlistSchema.safeParse({ url });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await followWishlist(parsed.data);
      setUrl('');
      showToast(text.added);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        setErrors(error.fields);
      } else if (error instanceof ApiError) {
        showToast(error.message);
      } else {
        showToast(t.common.networkError);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)} noValidate>
      <div className={styles.paste}>
        <span className={styles.check} aria-hidden="true" />
        <input
          className={styles.input}
          name="url"
          value={url}
          placeholder={text.paste}
          autoComplete="url"
          inputMode="url"
          aria-label={text.paste}
          aria-invalid={errors.url ? true : undefined}
          onChange={(event) => {
            setUrl(event.target.value);
            setErrors((current) => ({ ...current, url: undefined }));
          }}
        />
        <Button type="submit" variant="secondary" size="sm" className={styles.add} loading={saving}>
          {text.add}
        </Button>
      </div>
      {errors.url && <p className={styles.error}>* {errors.url}</p>}
    </form>
  );
}
