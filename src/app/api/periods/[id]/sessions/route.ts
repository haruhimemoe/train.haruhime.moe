/**
 * @file src/app/api/periods/[id]/sessions/route.ts
 * @desc POST: log a practice session in one of the caller's training periods (a day inside the
 *       period, minutes, focus, maps, notes, how it felt). 401 signed out; other sites refused;
 *       a strict body; 30 period writes a minute per user; 404 for a period that isn't theirs;
 *       422 for a day outside it; 409 past 500 sessions. 201 with the session's id. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { jsonError, noStore, parseJsonBody } from "@haruhimemoe/next-kit/server";
import {
  guardWrite,
  notFound,
  outsidePeriod,
  PERIOD_BODY_BYTES,
  type PeriodContext,
} from "@/lib/period-api";
import { sessionBodySchema } from "@/schemas/periods";
import { createSession } from "@/services/period-sessions";
import { getPeriod } from "@/services/periods";

/**
 * @function POST
 * @param request {Request} the session
 * @param context {PeriodContext} the period id
 * @returns {Promise<Response>} 201 with { id }, or the refusal
 */
export const POST = async (request: Request, context: PeriodContext): Promise<Response> => {
  const user = await guardWrite(request);
  if (user instanceof Response) return user;
  const body = await parseJsonBody(request, sessionBodySchema, { maxBytes: PERIOD_BODY_BYTES });
  if (!body.ok) return noStore(body.response);
  const { id } = await context.params;
  const period = await getPeriod(user.osuId, id);
  if (!period) return notFound("period");
  const outside = outsidePeriod(body.data.date, period);
  if (outside) return outside;
  const session = await createSession(user.osuId, id, body.data);
  if (!session) return noStore(jsonError(409, "A period holds 500 sessions."));
  return noStore(Response.json({ id: session.id }, { status: 201 }));
};
