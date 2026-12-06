import type { GiftBooking } from '@contracts/gift';
import { t } from '@contracts/i18n';

export function bookingLabel(booking: GiftBooking) {
  return booking.name ? t.gift.bookedBy(booking.name) : t.gift.bookedAnonymous;
}

/** Текст в рамке на странице подарка: пусто / имя / «получен» прячет рамку. */
export function ownerBookingNote(booking: GiftBooking | null, received: boolean) {
  if (received) return null;
  return booking ? bookingLabel(booking) : t.gift.hint;
}
