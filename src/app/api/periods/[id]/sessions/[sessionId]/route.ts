/**
 * @file src/app/api/periods/[id]/sessions/[sessionId]/route.ts
 * @desc PATCH: change a logged session (its day must stay inside the period). DELETE: remove
 *       it. Both: 401 signed out; other sites refused; 30 period writes a minute per user; 404
 *       for a session that isn't the caller's. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { noStore, parseJsonBody } from "@haruhimemoe/next-kit/server";
import { noContent } from "@/lib/api";
import {
  guardWrite,
  notFound,
  outsidePeriod,
  PERIOD_BODY_BYTES,
  type PeriodContext,
} from "@/lib/period-api";
import { sessionPatchSchema } from "@/schemas/periods";
import { deleteSession, getSession, updateSession } from "@/services/period-sessions";
import { getPeriod } from "@/services/periods";

/**
 * @function PATCH
 * @param request {Request} the change
 * @param context {PeriodContext} the period and session ids
 * @returns {Promise<Response>} 204 once changed, or the refusal
 */
export const PATCH = async (request: Request, context: PeriodContext): Promise<Response> => {
  const user = await guardWrite(request);
  if (user instanceof Response) return user;
  const body = await parseJsonBody(request, sessionPatchSchema, { maxBytes: PERIOD_BODY_BYTES });
  if (!body.ok) return noStore(body.response);
  const { id, sessionId = "" } = await context.params;
  const [period, session] = await Promise.all([
    getPeriod(user.osuId, id),
    getSession(user.osuId, id, sessionId),
  ]);
  if (!period || !session) return notFound("session");
  const outside = outsidePeriod(body.data.date, period);
  if (outside) return outside;
  await updateSession(user.osuId, sessionId, body.data);
  return noContent();
};

/**
 * @function DELETE
 * @param request {Request} the delete
 * @param context {PeriodContext} the period and session ids
 * @returns {Promise<Response>} 204 once deleted, or the refusal
 */
export const DELETE = async (request: Request, context: PeriodContext): Promise<Response> => {
  const user = await guardWrite(request);
  if (user instanceof Response) return user;
  const { id, sessionId = "" } = await context.params;
  return (await deleteSession(user.osuId, id, sessionId)) ? noContent() : notFound("session");
};
