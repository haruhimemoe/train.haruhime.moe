/**
 * @file scripts/catalog.ts
 * @desc Runs the map catalog walk locally with .env.local: `bun run catalog [--status loved]
 *       [--calls 40] [--downloads 300]`. Same service and budgets as the cron route; prints each
 *       finished page and the total.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { parseArgs } from "node:util";
import { MAX_CATALOG_CALLS } from "@/constants/catalog";
import { SEARCH_STATUSES } from "@/constants/osu";
import { closeDb } from "@/lib/db";
import type { SearchStatus } from "@/lib/osu-search";
import { runCatalog } from "@/services/catalog";

const { values } = parseArgs({
  options: {
    status: { type: "string" },
    calls: { type: "string", default: "20" },
    downloads: { type: "string", default: "100" },
  },
});

const status = SEARCH_STATUSES.find((s) => s === values.status);
if (values.status && !status) {
  console.error(`--status must be one of ${SEARCH_STATUSES.join(", ")}`);
  process.exit(1);
}
const calls = Math.min(MAX_CATALOG_CALLS, Math.max(1, Number(values.calls) || 20));
const downloads = Math.max(1, Number(values.downloads) || 100);

const run = await runCatalog({
  ...(status ? { status: status as SearchStatus } : {}),
  maxCalls: calls,
  maxDownloads: downloads,
  onPage: (page) =>
    console.log(
      `[catalog] ${page.status}: ${page.processed} seen, ${page.rated} rated, ${page.skipped} skipped`,
    ),
});
console.log(JSON.stringify(run));
await closeDb();
