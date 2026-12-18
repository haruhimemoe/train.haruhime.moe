/**
 * @file src/app/api/training/pools/[id]/route.ts
 * @desc DELETE: the owner deletes a saved training pool and its practice. 401 signed out; other
 *       sites refused; 404 when there is no such pool; 403 for another player's pool; 10 writes a
 *       minute per account. 204.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { jsonError, noStore } from "@haruhimemoe/next-kit/server";
import { RATE_LIMITS } from "@/constants/api";
import { limitUser, noContent, refuseCrossSite } from "@/lib/api";
import { getUserFromHeaders } from "@/lib/auth";
import { deletePool, getOwnedPool } from "@/services/training-pools";

type Context = { params: Promise<{ id: string }> };

/**
 * @function DELETE
 * @param request {Request} the delete
 * @param context {Context} the pool id
 * @returns {Promise<Response>} 204 once gone, or the refusal
 */
export const DELETE = async (request: Request, { params }: Context) => {
  const user = await getUserFromHeaders(request.headers);
  if (!user) return noStore(jsonError(401, "Sign in first."));
  const crossSite = refuseCrossSite(request);
  if (crossSite) return noStore(crossSite);
  const limited = await limitUser(RATE_LIMITS.trainingPoolWrites, user);
  if (limited) return limited;
  const owned = await getOwnedPool((await params).id, user.osuId);
  if (owned.status === "missing") return noStore(jsonError(404, "No such pool."));
  if (owned.status === "forbidden") return noStore(jsonError(403, "That pool isn't yours."));
  await deletePool(owned.pool._id);
  return noContent();
};
