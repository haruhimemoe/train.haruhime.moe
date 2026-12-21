/**
 * @file src/constants/catalog.ts
 * @desc The map skill catalog: which mods each map is stored at, the walk's budgets, the
 *       length buckets and the /maps page size.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Mon Dec 21, 2026
 */

/**
 * The rating stamp on catalog rows and map_demands shapes. Rows under it were rated with an
 * older skill set (3: analysis 0.3; 4: analysis 0.4 map tags, no deathstreams or small CS)
 * and get rated again. Bump it when
 * the skill ids, classes or shape fields change.
 */
export const RATING_VERSION = 4;

/** The mods each beatmap is stored at. HD shares the NM rating (no extra download). */
export const CATALOG_MODS = ["NM", "HD", "HR", "DT"] as const;

/** One of CATALOG_MODS. */
export type CatalogMods = (typeof CATALOG_MODS)[number];

/** The budget subject catalog searches count under (its own 20 a minute, plus the global 50). */
export const CATALOG_SUBJECT = "catalog";

/** Search pages a run may ask for when the caller doesn't say. */
export const DEFAULT_CATALOG_CALLS = 20;

/** The most search pages one run may ask for. */
export const MAX_CATALOG_CALLS = 40;

/** The most .osu downloads one run makes (the route's runs; the script may raise it). */
export const MAX_CATALOG_DOWNLOADS = 100;

/** A finished status is walked again from the top after this long, to pick up new maps. */
export const CATALOG_REWALK_MS = 24 * 60 * 60 * 1000;

/** Rows on one /maps page. */
export const CATALOG_PAGE_SIZE = 50;

/** Length buckets on /maps, in seconds after mods: [from, to). */
export const LENGTH_BUCKETS = {
  short: [0, 90],
  mid: [90, 180],
  long: [180, 300],
  marathon: [300, Number.POSITIVE_INFINITY],
} as const;

/** One of LENGTH_BUCKETS' names. */
export type LengthBucket = keyof typeof LENGTH_BUCKETS;

/** Highest star rating the /maps star filter accepts. */
export const MAX_FILTER_STARS = 15;

/** The weak skill block on /me: lowest skill with at least this confidence. */
export const WEAK_SKILL_MIN_CONFIDENCE = 0.3;

/** The weak skill block's star window around the player's usual stars. */
export const WEAK_SKILL_STAR_WINDOW = 0.4;

/** Maps the weak skill block reads from the catalog before fitting them. */
export const WEAK_SKILL_CANDIDATES = 40;

/** Maps the weak skill block shows. */
export const WEAK_SKILL_ROWS = 10;

/** A difficulty's page on osu!. */
export const OSU_BEATMAP_URL = "https://osu.ppy.sh/beatmaps/";

/** /maps with no ?stars= and no usual stars to go on: start here, not at beginner maps. */
export const DEFAULT_CATALOG_STARS: readonly [number, number] = [4, 6];

/** /maps with no ?stars= for a signed-in player: their usual stars, plus or minus this. */
export const USUAL_STARS_WINDOW = 0.75;
