import { authorize, authorizeAssistant, db, errorResponse, json, jsonBody } from '@/lib/server.mjs';
import { getSocialOptions, requestSocialOptions } from '@/lib/business/social-generation.mjs';
import { fail } from '@/lib/validation-core.mjs';

export const runtime = 'nodejs';
export async function GET(request, { params }) {
  try {
    const session = await authorize(request);
    const query = new URL(request.url).searchParams;
    const allowed = ['count', 'variable', 'requestId', 'latest'];
    if ([...query.keys()].some(key => !allowed.includes(key) || query.getAll(key).length !== 1) || query.has('latest') && query.get('latest') !== '1') fail('Consulta de opciones no válida.');
    const result = await getSocialOptions(await db(), (await params).id, session.user.id, {
      ...(query.has('count') && { count: Number(query.get('count')) }), ...(query.has('variable') && { variable: query.get('variable') }),
      requestId: query.get('requestId'), latest: query.get('latest') === '1'
    });
    return json(result);
  } catch (error) { return errorResponse(error); }
}

export async function POST(request, { params }) {
  try {
    const session = await authorizeAssistant(request, { write: true });
    return json(await requestSocialOptions(await db(), (await params).id, await jsonBody(request, { maxBytes: 12000 }), session), 202);
  } catch (error) { return errorResponse(error); }
}
