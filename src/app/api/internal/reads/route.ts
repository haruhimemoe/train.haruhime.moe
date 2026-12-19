/**
 * @file src/app/api/internal/reads/route.ts
 * @desc POST /api/internal/reads: one run of the background score reads, for a cron every
 *       minute. 404 while READS_SECRET is unset, 401 without it as a Bearer token. Advances up
 *       to 5 due jobs within the "reads" osu! budget (20 calls, 40 map downloads a run).
 *       Answers 200 with { jobs, calls, downloads, finished }. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { jsonError, noStore, refuseWithoutBearer } from "@haruhimemoe/next-kit/server";
import { getReadsSecret } from "@/env";
import { runReads } from "@/services/read-jobs";

/**
 * @function POST
 * @param request {Request} the cron's call
 * @returns {Promise<Response>} 200 with the run, or 401, 404, 429
 */
export const POST = async (request: Request) => {
  if (!getReadsSecret()) return noStore(jsonError(404, "Not found."));
  const refused = await refuseWithoutBearer(request, {
    secret: getReadsSecret,
    label: "reads",
    notConfigured: "Background reads aren't set up.",
    noStore: true,
  });
  if (refused) return refused;
  return noStore(Response.json(await runReads()));
};
