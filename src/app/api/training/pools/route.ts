/**
 * @file src/app/api/training/pools/route.ts
 * @desc POST: the signed-in player saves a training pool from a paste or a public pools.haruhime.moe
 *       link. 401 signed out; other sites refused; strict body; 10 writes a minute per account;
 *       400 with the reason and bad lines when no map reads; 409 at 20 saved pools. 201 with the id.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { jsonError, noStore, parseJsonBody } from "@haruhimemoe/next-kit/server";
import { RATE_LIMITS } from "@/constants/api";
import { MAX_SAVED_POOLS } from "@/constants/training";
import { limitUser, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import { savePoolBodySchema } from "@/schemas/training";
import { readPoolInput, savePool } from "@/services/training-pools";

/**
 * @function POST
 * @param request {Request} the save
 * @returns {Promise<Response>} 201 `{ id, errors }`, or the refusal
 */
export const POST = async (request: Request) => {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return noStore(jsonError(401, "Sign in first."));
  const crossSite = refuseCrossSite(request);
  if (crossSite) return noStore(crossSite);
  const body = await parseJsonBody(request, savePoolBodySchema);
  if (!body.ok) return noStore(body.response);
  const limited = await limitUser(RATE_LIMITS.trainingPoolWrites, user);
  if (limited) return limited;
  const input = await readPoolInput(body.data.pool, body.data.name);
  if (!input.ok) {
    return noStore(Response.json({ error: input.reason, errors: input.errors }, { status: 400 }));
  }
  const pool = await savePool(user.osuId, input, new Date());
  if (!pool) return noStore(jsonError(409, `You can save at most ${MAX_SAVED_POOLS} pools.`));
  return noStore(Response.json({ id: pool._id, errors: input.errors }, { status: 201 }));
};
