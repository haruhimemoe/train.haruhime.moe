/**
 * @file src/constants/training.ts
 * @desc Limits for tournament training: saved pools per player, how often a map's practice is
 *       checked again, and where public pools.haruhime.moe pools are read from.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** The most pools one player may save. */
export const MAX_SAVED_POOLS = 20;

/** A map's practice isn't checked again within this long of the last check. */
export const PRACTICE_RECHECK_MS = 10 * 60 * 1000;

/** Public pools are read from here, `<url><id>`. */
export const POOLS_API_URL = "https://pools.haruhime.moe/api/pools/";

/** How long reading a pool from pools.haruhime.moe may take. */
export const POOLS_TIMEOUT_MS = 10_000;

/** The largest pools.haruhime.moe answer read, in bytes. */
export const MAX_POOLS_BYTES = 512 * 1024;

/** The longest pool name kept. */
export const MAX_POOL_NAME = 80;

/** The longest pasted pool text read (40 maps with long links fit easily). */
export const MAX_POOL_TEXT = 6000;

/** The pool box's example: one map a line, slot then id or link. */
export const POOL_PLACEHOLDER =
  "NM1 1234567\nNM2 https://osu.ppy.sh/b/2345678\nHD1 3456789\nDT1 4567890";
