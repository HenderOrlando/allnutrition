import { authorize, db, errorResponse, json } from '@/lib/server.mjs';
import { readSocialDraft } from '@/lib/business/social-draft-reading.mjs';

export const runtime = 'nodejs';
export async function GET(request, { params }) {
  try {
    const session = await authorize(request);
    return json(await readSocialDraft(await db(), (await params).id, session.user.id));
  } catch (error) { return errorResponse(error); }
}
