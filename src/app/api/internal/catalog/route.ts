/**
 * @file src/app/api/internal/catalog/route.ts
 * @desc POST /api/internal/catalog: one run of the map catalog walk, for a cron (every 10
 *       minutes suggested). 404 while CATALOG_SECRET is unset, 401 without it as a Bearer
 *       token, 400 for a bad body. Body (optional) { status?, maxCalls? }. Answers 200 with
 *       { processed, rated, skipped, cursor, done }. Never cached.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { jsonError, noStore, refuseWithoutBearer } from "@haruhimemoe/next-kit/server";
import { getCatalogSecret } from "@/env";
import { catalogBodySchema } from "@/schemas/catalog";
import { runCatalog } from "@/services/catalog";

const MAX_BODY = 1024;

const readBody = async (request: Request): Promise<unknown> => {
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  if (text.trim() === "") return {};
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/**
 * @function POST
 * @param request {Request} the cron's call
 * @returns {Promise<Response>} 200 with the run, or 400, 401, 404, 429
 */
export const POST = async (request: Request) => {
  if (!getCatalogSecret()) return noStore(jsonError(404, "Not found."));
  const refused = await refuseWithoutBearer(request, {
    secret: getCatalogSecret,
    label: "catalog",
    notConfigured: "The catalog isn't set up.",
    noStore: true,
  });
  if (refused) return refused;
  const body = catalogBodySchema.safeParse(await readBody(request));
  if (!body.success) return noStore(jsonError(400, "Send { status?, maxCalls? }."));
  const run = await runCatalog({
    maxCalls: body.data.maxCalls,
    ...(body.data.status ? { status: body.data.status } : {}),
  });
  return noStore(
    Response.json({
      status: run.status,
      processed: run.processed,
      rated: run.rated,
      skipped: run.skipped,
      cursor: run.cursor,
      done: run.done,
    }),
  );
};
