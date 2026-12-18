/**
 * @file src/constants/matches.ts
 * @desc Limits for reading osu! multiplayer matches: pages a read may take, how long a cached match
 *       lives, and when an unfinished one is read again.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** Most pages (100 events each) one match read takes from osu!. */
export const MATCH_MAX_PAGES = 10;

/** A cached match is dropped this long after it was read (TTL index on fetchedAt). */
export const MATCH_CACHE_TTL_SECONDS = 30 * 24 * 60 * 60;

/** An unfinished match is read again once its copy is this old. */
export const MATCH_REFRESH_MS = 60_000;
