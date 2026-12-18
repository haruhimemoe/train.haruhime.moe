/**
 * @file src/app/api/training/pools/[id]/refresh/route.ts
 * @desc POST: the owner checks their practice on a saved pool (their scores on each map since
 *       import, through the osu! budget). 401 signed out; other sites refused; 404 / 403 as for
 *       delete; 5 a minute per account. 200 `{ checked, fresh, partial }`.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { jsonError, noStore, userSubject } from "@haruhimemoe/next-kit/server";
import { RATE_LIMITS } from "@/constants/api";
import { limitUser, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import { osuBudget } from "@/lib/osu";
import { refreshPractice } from "@/services/practice";
import { getOwnedPool } from "@/services/training-pools";

type Context = { params: Promise<{ id: string }> };

/** Up to 40 osu! calls in one refresh. */
export const maxDuration = 60;

/**
 * @function POST
 * @param request {Request} the refresh
 * @param context {Context} the pool id
 * @returns {Promise<Response>} what was checked, or the refusal
 */
export const POST = async (request: Request, { params }: Context) => {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return noStore(jsonError(401, "Sign in first."));
  const crossSite = refuseCrossSite(request);
  if (crossSite) return noStore(crossSite);
  const limited = await limitUser(RATE_LIMITS.practiceRefresh, user);
  if (limited) return limited;
  const owned = await getOwnedPool((await params).id, user.osuId);
  if (owned.status === "missing") return noStore(jsonError(404, "No such pool."));
  if (owned.status === "forbidden") return noStore(jsonError(403, "That pool isn't yours."));
  const result = await refreshPractice(owned.pool, osuBudget.gate(userSubject(user)), new Date());
  return noStore(Response.json(result));
};
