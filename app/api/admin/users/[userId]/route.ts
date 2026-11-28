import { adminFromRequest, readJson, updateUser } from '@server/admin';
import { limitUser } from '@server/rate-limit';

export async function PATCH(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const auth = await adminFromRequest();
  if ('response' in auth) return auth.response;
  const limited = await limitUser(auth.admin.id, 'admin');
  if (limited) return limited;
  const json = await readJson(request);
  if ('response' in json) return json.response;

  const { userId } = await params;
  const result = await updateUser(userId, json.body);
  if (!result.ok) {
    return Response.json(
      { error: { code: result.code, message: result.message, fields: result.fields } },
      { status: result.status },
    );
  }

  return Response.json(result.user);
}
