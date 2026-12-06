import { t } from '@contracts/i18n';
import { ownerOfWishlist } from '@server/admin';
import { getSessionUser } from '@server/auth';
import { limitUser } from '@server/rate-limit';
import { deleteWishlist, updateWishlist } from '@server/wishlists';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const unauthorized = () =>
  Response.json({ error: { code: 'unauthorized', message: t.api.unauthorized } }, { status: 401 });
const notFound = () => Response.json({ error: { code: 'not_found', message: t.api.notFound } }, { status: 404 });

export async function PATCH(request: Request, { params }: RouteContext<'/api/wishlists/[wishlistId]'>) {
  const session = await getSessionUser();
  if (!session) return unauthorized();
  const limited = await limitUser(session.id, 'wishlists');
  if (limited) return limited;
  const { wishlistId } = await params;
  if (!UUID.test(wishlistId)) return notFound();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: { code: 'invalid_json', message: t.api.invalidJson } }, { status: 400 });
  }

  const result = await updateWishlist(await ownerOfWishlist(session, wishlistId), wishlistId, body);
  if (!result.ok) {
    return Response.json(
      { error: { code: result.code, message: result.message, fields: result.fields } },
      { status: result.status },
    );
  }
  return new Response(null, { status: 204 });
}

export async function DELETE(_request: Request, { params }: RouteContext<'/api/wishlists/[wishlistId]'>) {
  const session = await getSessionUser();
  if (!session) return unauthorized();
  const limited = await limitUser(session.id, 'wishlists');
  if (limited) return limited;
  const { wishlistId } = await params;
  if (!UUID.test(wishlistId) || !(await deleteWishlist(await ownerOfWishlist(session, wishlistId), wishlistId))) {
    return notFound();
  }
  return new Response(null, { status: 204 });
}
