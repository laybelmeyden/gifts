import type { FollowWishlistInput } from '@contracts/friends';
import { apiFetch } from '@shared/api';

export function followWishlist(input: FollowWishlistInput) {
  return apiFetch<void>('/friends', { method: 'POST', json: input });
}

export function unfollowWishlist(wishlistId: string) {
  return apiFetch<void>(`/friends/${encodeURIComponent(wishlistId)}`, { method: 'DELETE' });
}
