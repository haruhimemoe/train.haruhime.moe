/**
 * @file src/constants/db.ts
 * @desc Collection names and query limits for train's database.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

/** Per-IP and per-account rate-limit counters (next-kit's limiter and osu! budget). */
export const RATE_LIMITS_COLLECTION = "rate_limits";

/** Each map's difficulty after mods, keyed by beatmap id and mods ("<id>:<MODS>"). */
export const MAP_DEMANDS_COLLECTION = "map_demands";

/** A player's notes on their own scores: one row per osu! id. */
export const ADJUSTMENTS_COLLECTION = "adjustments";

/** Collections holding an identity user id (none yet: train keys people by osu! id). */
export const USER_ID_REFERENCES: readonly { collection: string; field: string }[] = [];

/** How long one database query may run. */
export const QUERY_TIME_MS = 2000;
