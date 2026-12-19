/**
 * @file src/lib/period-api.ts
 * @desc Shared steps for the period routes: the signed-in, same-site guard, the write limit,
 *       a 404 for rows that aren't the caller's, and the checks a schema can't make alone
 *       (a pool that is the caller's own, a session date inside its period).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { jsonError, noStore } from "@haruhimemoe/next-kit/server";
import { PERIOD_WRITES } from "@/constants/periods";
import { limitUser, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import type { Period } from "@/services/periods";
import { getOwnedPool } from "@/services/training-pools";

/** A route's params. */
export type PeriodContext = { params: Promise<{ id: string; sessionId?: string }> };

/** Largest period or session body, in bytes. */
export const PERIOD_BODY_BYTES = 8 * 1024;

/**
 * @function guardWrite
 * @param request {Request} the request
 * @returns {Promise<{ osuId: number } | Response>} the caller, or the 401, 403 or 429
 */
export const guardWrite = async (request: Request): Promise<{ osuId: number } | Response> => {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return noStore(jsonError(401, "Sign in first."));
  const crossSite = refuseCrossSite(request);
  if (crossSite) return noStore(crossSite);
  const limited = await limitUser(PERIOD_WRITES, user);
  return limited ?? { osuId: user.osuId };
};

/**
 * @function notFound
 * @param what {string} "period" or "session"
 * @returns {Response} a no-store 404
 */
export const notFound = (what: string): Response => noStore(jsonError(404, `No such ${what}.`));

/**
 * @function badPool
 * @param poolId {string | null | undefined} the pool a body names
 * @param osuId {number} the caller
 * @returns {Promise<Response | null>} a 422 when it isn't one of their saved pools
 */
export const badPool = async (
  poolId: string | null | undefined,
  osuId: number,
): Promise<Response | null> => {
  if (!poolId) return null;
  const owned = await getOwnedPool(poolId, osuId);
  return owned.status === "ok" ? null : noStore(jsonError(422, "Pick one of your saved pools."));
};

/**
 * @function outsidePeriod
 * @param date {string | undefined} a session date
 * @param period {Pick<Period, "start" | "end">} its period
 * @returns {Response | null} a 422 when the date is outside the period
 */
export const outsidePeriod = (
  date: string | undefined,
  period: Pick<Period, "start" | "end">,
): Response | null =>
  date === undefined || (date >= period.start && date <= period.end)
    ? null
    : noStore(jsonError(422, `Pick a day from ${period.start} to ${period.end}.`));
