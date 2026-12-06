import { WISHLIST_ID_RE } from '@contracts/friends';
import { t } from '@contracts/i18n';
import { getSessionUser } from '@server/auth';
import { unfollowWishlist } from '@server/friends';
import { limitUser } from '@server/rate-limit';

export async function DELETE(_request: Request, { params }: RouteContext<'/api/friends/[wishlistId]'>) {
  const session = await getSessionUser();
  if (!session) {
    return Response.json({ error: { code: 'unauthorized', message: t.api.unauthorized } }, { status: 401 });
  }
  const limited = await limitUser(session.id, 'friends');
  if (limited) return limited;

  const { wishlistId } = await params;
  if (!WISHLIST_ID_RE.test(wishlistId) || !(await unfollowWishlist(session.id, wishlistId))) {
    return Response.json({ error: { code: 'not_found', message: t.api.notFound } }, { status: 404 });
  }
  return new Response(null, { status: 204 });
}
