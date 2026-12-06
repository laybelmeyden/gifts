import type { UpdateWishlistInput } from '@contracts/wishlist';
import { apiFetch } from '@shared/api';

export function updateWishlist(wishlistId: string, input: UpdateWishlistInput) {
  return apiFetch<void>(`/wishlists/${encodeURIComponent(wishlistId)}`, { method: 'PATCH', json: input });
}
