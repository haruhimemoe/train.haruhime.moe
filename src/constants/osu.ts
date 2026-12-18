/**
 * @file src/constants/osu.ts
 * @desc osu! API budgets, score fetch sizes, and how long fetched files and lookups are kept.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
 */

/** Every osu! API call across instances: 50 a minute. */
export const OSU_API_BUDGET = {
  scope: "osu-api",
  subject: "global",
  limit: 50,
  windowSeconds: 60,
} as const;

/** Every osu! API call per IP: 20 a minute. */
export const OSU_API_BUDGET_PER_IP = { scope: "osu-api-ip", limit: 20, windowSeconds: 60 } as const;

/** Scores fetched per list: pinned and best take osu!'s maximum, recent a smaller page. */
export const SCORE_LIMITS = { pinned: 100, best: 100, recent: 50 } as const;

/** .osu files are fetched from here (osu!'s own file endpoint, no token). */
export const OSU_FILE_URL = "https://osu.ppy.sh/osu/";

/** The largest .osu file accepted, in bytes. */
export const MAX_OSU_FILE_BYTES = 5 * 1024 * 1024;

/** How long fetching one .osu file may take. */
export const OSU_FILE_TIMEOUT_MS = 15_000;

/** At most this many .osu files are fetched for one profile, so a first visit stays bounded. */
export const MAX_NEW_MAPS_PER_PROFILE = 120;

/** How many .osu files are fetched at once. */
export const OSU_FILE_CONCURRENCY = 6;

/** osu!'s beatmapset search (osu! standard only, filtered by status). */
export const OSU_SEARCH_URL = "https://osu.ppy.sh/api/v2/beatmapsets/search";

/** osu!'s OAuth token endpoint, for the client-credentials token search uses. */
export const OSU_TOKEN_URL = "https://osu.ppy.sh/oauth/token";

/** How long one search call may take. */
export const OSU_SEARCH_TIMEOUT_MS = 15_000;

/** Beatmapset statuses the catalog walks. */
export const SEARCH_STATUSES = ["ranked", "loved", "graveyard", "pending"] as const;
