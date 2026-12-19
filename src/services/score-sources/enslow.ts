/**
 * @file src/services/score-sources/enslow.ts
 * @desc Slot for the enslow score DB, a logger that keeps every score a player sets (loved,
 *       graveyard and unranked plays osu!'s lists leave out). Not built yet: null means the
 *       read job skips it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { ScoreSource } from "@/services/score-sources/types";

// TODO(enslow score DB): build this adapter when the API exists.
// - Env: add ENSLOW_API_URL (and a key if it needs one) to src/env.ts and .env.example then.
// - step(osuId, cursor, ctx): call ctx.beforeCall() only if the DB shares osu!'s budget,
//   otherwise keep its own limit. Page by the DB's cursor (store it as { page: string }).
// - Map each row to { score: OsuScore, source: "other" }: ids, beatmapId, mods as
//   { acronym }, accuracy 0 to 1, maxCombo, statistics.miss, passed, endedAt (ISO), and
//   beatmap / beatmapset names when the DB has them. Keep osu! standard only.
// - Return done: true on the last page; the job then rates the new maps.

/** The enslow score DB source; null until its API exists. */
export const enslowSource: ScoreSource | null = null;
