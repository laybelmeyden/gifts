'use client';

import { t } from '@contracts/i18n';
import { ApiError } from '@shared/api';
import { ConfirmModal, useModal, useToast } from '@shared/ui';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { unfollowWishlist } from '../api/follow-wishlist';

const text = t.friends;

type UnsubscribeWishlistProps = {
  wishlistId: string;
  title: string;
  ownerName: string;
  className?: string;
  children: ReactNode;
};

export function UnsubscribeWishlist({ wishlistId, title, ownerName, className, children }: UnsubscribeWishlistProps) {
  const router = useRouter();
  const showToast = useToast();
  const { openModal, closeModal } = useModal();
  const [saving, setSaving] = useState(false);
  const modal = `unfollow-wishlist:${wishlistId}`;

  async function unfollow() {
    setSaving(true);
    try {
      await unfollowWishlist(wishlistId);
      closeModal();
      showToast(text.unsubscribed);
      router.refresh();
    } catch (error) {
      showToast(error instanceof ApiError ? error.message : t.common.networkError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button className={className} type="button" onClick={() => openModal(modal)}>
        {children}
      </button>
      <ConfirmModal
        name={modal}
        title={text.unsubscribeTitle}
        lead={text.unsubscribeLead(title, ownerName)}
        keepLabel={text.keep}
        confirmLabel={text.confirm}
        tone="soft"
        loading={saving}
        onConfirm={() => void unfollow()}
      />
    </>
  );
}
