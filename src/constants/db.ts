/**
 * @file src/constants/db.ts
 * @desc Collection names and query limits for train's database.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

/** Per-IP and per-account rate-limit counters (next-kit's limiter and osu! budget). */
export const RATE_LIMITS_COLLECTION = "rate_limits";

/** Each map's difficulty after mods, keyed by beatmap id and mods ("<id>:<MODS>"). */
export const MAP_DEMANDS_COLLECTION = "map_demands";

/** A player's notes on their own scores: one row per osu! id. */
export const ADJUSTMENTS_COLLECTION = "adjustments";

/** The map skill catalog: one row per beatmap and mods ("<beatmapId>:<MODS>"). Not personal. */
export const MAP_CATALOG_COLLECTION = "map_catalog";

/** Where the catalog walk left off, one row per beatmap status. */
export const CATALOG_CURSOR_COLLECTION = "catalog_cursor";

/** Fetched osu! multiplayer matches, keyed by match id. */
export const MATCH_CACHE_COLLECTION = "match_cache";

/** Mappools a player imported for training, keyed by ownerId (osu! id). */
export const SAVED_POOLS_COLLECTION = "saved_pools";

/** A player's best score and attempts per saved pool map, keyed by ownerId (osu! id). */
export const POOL_PRACTICE_COLLECTION = "pool_practice";

/** Teams a player saved (their own and opponents), keyed by ownerId (osu! id). */
export const TEAMS_COLLECTION = "teams";

/** Background score reads, one row per player (_id: osu! id). Deleted with the account. */
export const READ_JOBS_COLLECTION = "read_jobs";

/** Scores read for a player ("<osuId>:<scoreId>", with osuId). Deleted with the account. */
export const PLAYER_SCORES_COLLECTION = "player_scores";

/** The field on a map_demands row that holds the map's shape (by beatmap; mods don't change it). */
export const MAP_SHAPE_FIELD = "shape";

/** A player's training periods, keyed by ownerId (osu! id). */
export const TRAINING_PERIODS_COLLECTION = "training_periods";

/** Logged practice sessions inside a period, keyed by ownerId (osu! id). */
export const TRAINING_SESSIONS_COLLECTION = "training_sessions";

/** One skill index snapshot per player per day ("<osuId>:<YYYY-MM-DD>", with ownerId). */
export const INDEX_SNAPSHOTS_COLLECTION = "index_snapshots";

/** Collections with one owner's rows (ownerId = osu! id): exported and deleted with the account. */
export const OWNED_COLLECTIONS = [
  SAVED_POOLS_COLLECTION,
  POOL_PRACTICE_COLLECTION,
  TEAMS_COLLECTION,
  TRAINING_PERIODS_COLLECTION,
  TRAINING_SESSIONS_COLLECTION,
  INDEX_SNAPSHOTS_COLLECTION,
] as const;

/** Collections holding an identity user id (none yet: train keys people by osu! id). */
export const USER_ID_REFERENCES: readonly { collection: string; field: string }[] = [];

/** How long one database query may run. */
export const QUERY_TIME_MS = 2000;
