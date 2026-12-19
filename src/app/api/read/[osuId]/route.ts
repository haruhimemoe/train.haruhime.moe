/**
 * @file src/app/api/read/[osuId]/route.ts
 * @desc GET /api/read/[osuId]: how far a player's background score read got, for the read
 *       progress slot's polling. No sign-in (it says nothing a profile page doesn't), 60 a
 *       minute per IP, 400 for an id that isn't a positive whole number, cached 5 seconds.
 *       Answers 200 with ReadStatus { state, mapsRated, mapsTotal, scores, etaSeconds }.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { jsonError, noStore } from "@haruhimemoe/next-kit/server";
import { RATE_LIMITS } from "@/constants/api";
import { limitIp } from "@/lib/rate-limit";
import { getReadStatus } from "@/services/read-view";

type Context = { params: Promise<{ osuId: string }> };

const ID = /^[1-9]\d{0,9}$/;

/**
 * @function GET
 * @param request {Request} the poll
 * @param context {Context} the player's osu! id
 * @returns {Promise<Response>} 200 with the read status, or 400, 429
 */
export const GET = async (request: Request, { params }: Context) => {
  const limited = await limitIp(RATE_LIMITS.readStatus, request.headers);
  if (limited) return limited;
  const raw = (await params).osuId;
  if (!ID.test(raw)) return noStore(jsonError(400, "Send an osu! id."));
  const status = await getReadStatus(Number(raw));
  return Response.json(status, { headers: { "Cache-Control": "private, max-age=5" } });
};
