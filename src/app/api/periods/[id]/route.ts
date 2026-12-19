/**
 * @file src/app/api/periods/[id]/route.ts
 * @desc PATCH: change a training period (the dates must still fit together). DELETE: remove it
 *       and its sessions. Both: 401 signed out; other sites refused; 30 period writes a minute
 *       per user; 404 for a period that isn't the caller's. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { jsonError, noStore, parseJsonBody } from "@haruhimemoe/next-kit/server";
import { noContent } from "@/lib/api";
import {
  badPool,
  guardWrite,
  notFound,
  PERIOD_BODY_BYTES,
  type PeriodContext,
} from "@/lib/period-api";
import { datesFit, periodPatchSchema } from "@/schemas/periods";
import { deletePeriod, getPeriod, updatePeriod } from "@/services/periods";

/**
 * @function PATCH
 * @param request {Request} the change
 * @param context {PeriodContext} the period id
 * @returns {Promise<Response>} 204 once changed, or the refusal
 */
export const PATCH = async (request: Request, context: PeriodContext): Promise<Response> => {
  const user = await guardWrite(request);
  if (user instanceof Response) return user;
  const body = await parseJsonBody(request, periodPatchSchema, { maxBytes: PERIOD_BODY_BYTES });
  if (!body.ok) return noStore(body.response);
  const { id } = await context.params;
  const period = await getPeriod(user.osuId, id);
  if (!period) return notFound("period");
  const start = body.data.start ?? period.start;
  const end = body.data.end ?? period.end;
  if (!datesFit(start, end))
    return noStore(jsonError(422, "End on or after the start, at most a year later."));
  const pool = await badPool(body.data.poolId, user.osuId);
  if (pool) return pool;
  await updatePeriod(user.osuId, id, body.data);
  return noContent();
};

/**
 * @function DELETE
 * @param request {Request} the delete
 * @param context {PeriodContext} the period id
 * @returns {Promise<Response>} 204 once deleted, or the refusal
 */
export const DELETE = async (request: Request, context: PeriodContext): Promise<Response> => {
  const user = await guardWrite(request);
  if (user instanceof Response) return user;
  const { id } = await context.params;
  return (await deletePeriod(user.osuId, id)) ? noContent() : notFound("period");
};
