'use client';

import { t } from '@contracts/i18n';
import { useSession } from '@entities/session';
import { ApiError } from '@shared/api';
import { routes, withNext } from '@shared/config';
import { useToast } from '@shared/ui';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { followWishlist } from '../api/follow-wishlist';

type SubscribeWishlistProps = {
  wishlistId: string;
  className?: string;
  children: ReactNode;
};

export function SubscribeWishlist({ wishlistId, className, children }: SubscribeWishlistProps) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const showToast = useToast();
  const [saving, setSaving] = useState(false);

  async function subscribe() {
    if (session.status !== 'authenticated') {
      router.push(withNext(routes.signIn, pathname));
      return;
    }
    setSaving(true);
    try {
      await followWishlist({ url: `/w/${wishlistId}` });
      showToast(t.friends.added);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        showToast(t.friends.added);
        router.refresh();
      } else {
        showToast(error instanceof ApiError ? error.message : t.common.networkError);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <button className={className} type="button" disabled={saving} onClick={() => void subscribe()}>
      {children}
    </button>
  );
}
