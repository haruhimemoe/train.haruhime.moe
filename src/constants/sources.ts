/**
 * @file src/constants/sources.ts
 * @desc Where a player's scores come from and the background read's budgets. Sources run in
 *       the order of SCORE_SOURCE_IDS; adding the enslow score DB is one more id here and its
 *       adapter in src/services/score-sources/enslow.ts.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

/** Score sources, in the order a read job runs them. */
export const SCORE_SOURCE_IDS = ["osu", "enslow"] as const;

/** One of SCORE_SOURCE_IDS. */
export type ScoreSourceId = (typeof SCORE_SOURCE_IDS)[number];

/** The osu! budget subject background reads count under (20 a minute, plus the global 50). */
export const READS_SUBJECT = "reads";

/** Most osu! calls one background run makes, across every job. */
export const READS_MAX_CALLS = 20;

/** Most .osu downloads one background run makes, across every job. */
export const READS_MAX_DOWNLOADS = 40;

/** Most jobs one background run advances. */
export const READS_MAX_JOBS = 5;

/** New maps a profile view rates inline; the job rates the rest. */
export const INLINE_NEW_MAPS = 20;

/** A running job waits this long between runs. */
export const READ_STEP_MS = 60_000;

/** A job that hit a spent budget waits this long. */
export const READ_BACKOFF_MS = 5 * 60_000;

/** A running job older than this starts over when its profile is viewed. */
export const READ_STALE_MS = 6 * 60 * 60_000;

/** A finished job reads again after this long, when its profile is viewed. */
export const READ_REFRESH_MS = 24 * 60 * 60_000;

/** One map's user scores are asked for at most once in this long. */
export const MAP_RECHECK_MS = 24 * 60 * 60_000;

/** osu!'s most played list: maps per page (its maximum). */
export const MOST_PLAYED_PAGE = 100;

/** The most most-played maps a read queues. */
export const MOST_PLAYED_MAX = 500;

/** The read progress slot polls this often while a read runs. */
export const READ_POLL_MS = 4_000;
