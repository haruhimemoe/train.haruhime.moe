/**
 * @file src/utils/catalog-query.ts
 * @desc /maps search params: read into a CatalogFilter (anything unreadable is dropped, never
 *       an error), turned into a map_catalog query, and written back into links.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { type MapCategory, SUB_SKILL_IDS, type SubSkill } from "@haruhimemoe/analysis";
import {
  CATALOG_MODS,
  type CatalogMods,
  LENGTH_BUCKETS,
  type LengthBucket,
  MAX_FILTER_STARS,
} from "@/constants/catalog";
import { SEARCH_STATUSES } from "@/constants/osu";
import { categoryAliases, currentCategory, currentId } from "@/utils/skill-ids";

/** A beatmapset status the catalog holds. */
export type CatalogStatus = (typeof SEARCH_STATUSES)[number];

/** What /maps shows: every filter is optional except the mods (NM by default). */
export type CatalogFilter = {
  skill: MapCategory | null;
  status: CatalogStatus | null;
  stars: readonly [number, number] | null;
  length: LengthBucket | null;
  mods: CatalogMods;
  sub: SubSkill | null;
  page: number;
};

/** The share of its skill a sub-skill needs for ?sub= to keep a map. */
export const MIN_SUB_SHARE = 0.3;

/** Raw search params as Next.js passes them. */
export type RawParams = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const pick = <T extends string>(list: readonly T[], value: string | undefined): T | null =>
  list.find((item) => item === value) ?? null;

const half = (value: number): number =>
  Math.min(MAX_FILTER_STARS, Math.max(0, Math.round(value * 2) / 2));

/**
 * @function parseStars
 * @param value {string | undefined} "min-max", like "5-6.5"
 * @returns {readonly [number, number] | null} both ends on 0.5 steps, low first; null when
 *          unreadable
 */
export const parseStars = (value: string | undefined): readonly [number, number] | null => {
  const match = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(value?.trim() ?? "");
  if (!match) return null;
  const a = half(Number(match[1]));
  const b = half(Number(match[2]));
  return a <= b ? [a, b] : [b, a];
};

/**
 * @function parseCatalogFilter
 * @param params {RawParams} the page's search params
 * @returns {CatalogFilter} the filter
 */
export const parseCatalogFilter = (params: RawParams): CatalogFilter => {
  const page = Number.parseInt(one(params.page) ?? "", 10);
  return {
    skill: currentCategory(one(params.skill)),
    status: pick(SEARCH_STATUSES, one(params.status)),
    stars: parseStars(one(params.stars)),
    length: pick(Object.keys(LENGTH_BUCKETS) as LengthBucket[], one(params.length)),
    mods: pick(CATALOG_MODS, one(params.mods)?.toUpperCase()) ?? "NM",
    sub: pick(SUB_SKILL_IDS, currentId(one(params.sub) ?? "") ?? undefined),
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 10_000) : 1,
  };
};

/**
 * @function catalogQuery
 * @param filter {CatalogFilter} the filter
 * @returns {Record<string, unknown>} the map_catalog query
 */
export const catalogQuery = (filter: CatalogFilter): Record<string, unknown> => {
  const query: Record<string, unknown> = { bucket: filter.mods };
  if (filter.skill) query["class.primary"] = { $in: categoryAliases(filter.skill) };
  if (filter.status) query.status = filter.status;
  if (filter.sub) query[`subShares.${filter.sub}`] = { $gte: MIN_SUB_SHARE };
  if (filter.stars) query.stars = { $gte: filter.stars[0], $lt: filter.stars[1] + 0.005 };
  if (filter.length) {
    const [from, to] = LENGTH_BUCKETS[filter.length];
    query.lengthSec = Number.isFinite(to) ? { $gte: from, $lt: to } : { $gte: from };
  }
  return query;
};

/**
 * @function catalogHref
 * @param filter {CatalogFilter} the current filter
 * @param page {number} the page to link to
 * @returns {string} /maps with the filter's params (defaults left out)
 */
export const catalogHref = (filter: CatalogFilter, page: number): string => {
  const params = new URLSearchParams();
  if (filter.skill) params.set("skill", filter.skill);
  if (filter.status) params.set("status", filter.status);
  if (filter.stars) params.set("stars", `${filter.stars[0]}-${filter.stars[1]}`);
  if (filter.length) params.set("length", filter.length);
  if (filter.mods !== "NM") params.set("mods", filter.mods);
  if (filter.sub) params.set("sub", filter.sub);
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `/maps?${text}` : "/maps";
};
