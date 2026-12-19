/**
 * @file src/app/api/periods/route.ts
 * @desc POST: the signed-in player starts a training period (name, dates, optional saved pool
 *       or tournament, goals). 401 signed out; other sites refused; a strict body; 30 period
 *       writes a minute per user; 422 for a pool that isn't theirs; 409 past 20 periods. 201
 *       with the period's id. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { jsonError, noStore, parseJsonBody } from "@haruhimemoe/next-kit/server";
import { badPool, guardWrite, PERIOD_BODY_BYTES } from "@/lib/period-api";
import { periodBodySchema } from "@/schemas/periods";
import { createPeriod } from "@/services/periods";

/**
 * @function POST
 * @param request {Request} the new period
 * @returns {Promise<Response>} 201 with { id }, or the refusal
 */
export const POST = async (request: Request): Promise<Response> => {
  const user = await guardWrite(request);
  if (user instanceof Response) return user;
  const body = await parseJsonBody(request, periodBodySchema, { maxBytes: PERIOD_BODY_BYTES });
  if (!body.ok) return noStore(body.response);
  const pool = await badPool(body.data.poolId, user.osuId);
  if (pool) return pool;
  const period = await createPeriod(user.osuId, body.data);
  if (!period) return noStore(jsonError(409, "You can keep 20 periods. Delete one first."));
  return noStore(Response.json({ id: period.id }, { status: 201 }));
};
