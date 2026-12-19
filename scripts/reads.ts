/**
 * @file scripts/reads.ts
 * @desc Runs one pass of the background score reads locally with .env.local: `bun run reads`.
 *       Same service and budgets as the cron route; prints what the run did.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { closeDb } from "@/lib/db";
import { runReads } from "@/services/read-jobs";

console.log(JSON.stringify(await runReads()));
await closeDb();
