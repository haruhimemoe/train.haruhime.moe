/**
 * @file src/app/api/adjustments/route.ts
 * @desc PUT: the signed-in user saves their notes (off days, ignored chokes, self-ratings). 401 signed out; requests from other sites refused; a strict JSON body; 20 saves a minute per osu! account. 204. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { jsonError, noStore, parseJsonBody } from "@haruhimemoe/next-kit/server";
import { RATE_LIMITS } from "@/constants/api";
import { limitUser, noContent, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import { adjustmentsBodySchema } from "@/schemas/adjustments";
import { saveAdjustments } from "@/services/adjustments";

/**
 * @function PUT
 * @param request {Request} the save
 * @returns {Promise<Response>} 204 once saved, or the refusal
 */
export async function PUT(request: Request) {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return noStore(jsonError(401, "Sign in first."));
  const crossSite = refuseCrossSite(request);
  if (crossSite) return noStore(crossSite);
  const body = await parseJsonBody(request, adjustmentsBodySchema);
  if (!body.ok) return noStore(body.response);
  const limited = await limitUser(RATE_LIMITS.adjustmentWrites, user);
  if (limited) return limited;
  await saveAdjustments(user.osuId, body.data);
  return noContent();
}
