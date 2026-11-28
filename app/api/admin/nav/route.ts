import { adminFromRequest, readJson } from '@server/admin';
import { limitUser } from '@server/rate-limit';
import { setNavVisibility } from '@server/settings';

export async function PUT(request: Request) {
  const auth = await adminFromRequest();
  if ('response' in auth) return auth.response;
  const limited = await limitUser(auth.admin.id, 'admin');
  if (limited) return limited;
  const json = await readJson(request);
  if ('response' in json) return json.response;

  const result = await setNavVisibility(json.body);
  if (!result.ok) {
    return Response.json({ error: { code: result.code, message: result.message } }, { status: result.status });
  }

  return new Response(null, { status: 204 });
}
