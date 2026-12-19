/**
 * @file src/utils/catalog-rows.ts
 * @desc Turns one rated beatmap into its map_catalog rows: NM, HD (the NM rating, classified
 *       with HD's reading boost), HR and DT, each with its skill class from classifyMap.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  type Bucket,
  classifyMap,
  type MapClass,
  type MapDemand,
  type MapShape,
  type Skill,
  SUB_SKILL_IDS,
  subShares,
} from "@haruhimemoe/analysis";
import { type CatalogMods, RATING_VERSION } from "@/constants/catalog";

/** One map_catalog row: a beatmap at one mod set. */
export type CatalogRow = {
  _id: string;
  beatmapId: number;
  setId: number;
  status: string;
  artist: string;
  title: string;
  version: string;
  mapper: string;
  mods: string[];
  bucket: Bucket;
  stars: number;
  lengthSec: number;
  bpm: number;
  ar: number;
  od: number;
  cs: number;
  map: MapDemand;
  class: MapClass;
  subShares?: SubShareDoc;
  /** The map's shape (before mods), so fits on catalog rows can read alt and tech. */
  shape?: MapShape;
  /** RATING_VERSION when written; missing on rows from before it. */
  ratingVersion?: number;
  sourceUpdated: string | null;
  updatedAt: Date;
};

/** Sub-skill shares nested by skill ({ aim: { jumps: 0.6 } }): Mongo field names can't hold dots. */
export type SubShareDoc = Partial<Record<Skill, Record<string, number>>>;

/** What the catalog knows about a beatmap before rating it. */
export type CatalogMeta = {
  beatmapId: number;
  setId: number;
  status: string;
  artist: string;
  title: string;
  version: string;
  mapper: string;
  sourceUpdated: string | null;
};

/** A beatmap's ratings: NM always, HR and DT when they worked out, and its shape when read. */
export type RatedMap = {
  NM: MapDemand;
  HR: MapDemand | null;
  DT: MapDemand | null;
  shape?: MapShape | null;
};

/**
 * @function subShareDoc
 * @param map {MapDemand} the map after mods
 * @param shape {MapShape} its shape
 * @param mods {readonly string[]} the mods
 * @returns {SubShareDoc} each sub-skill's share of its skill, rounded to 3 places
 */
export const subShareDoc = (
  map: MapDemand,
  shape: MapShape,
  mods: readonly string[],
): SubShareDoc => {
  const shares = subShares(map, shape, mods);
  const doc: SubShareDoc = {};
  for (const id of SUB_SKILL_IDS) {
    const [skill, sub] = id.split(".") as [Skill, string];
    doc[skill] = { ...doc[skill], [sub]: Math.round(shares[id] * 1000) / 1000 };
  }
  return doc;
};

/**
 * @function catalogId
 * @param beatmapId {number} the difficulty
 * @param mods {CatalogMods} the mod set
 * @returns {string} the row's _id, "<beatmapId>:<mods>"
 */
export const catalogId = (beatmapId: number, mods: CatalogMods): string => `${beatmapId}:${mods}`;

const row = (
  meta: CatalogMeta,
  mods: CatalogMods,
  map: MapDemand,
  shape: MapShape | null | undefined,
  now: Date,
): CatalogRow => {
  const acronyms = mods === "NM" ? [] : [mods];
  return {
    _id: catalogId(meta.beatmapId, mods),
    ...meta,
    mods: acronyms,
    bucket: mods,
    stars: map.stars,
    lengthSec: map.lengthSec,
    bpm: map.bpm,
    ar: map.ar,
    od: map.od,
    cs: map.cs,
    map,
    class: classifyMap(map, acronyms, shape ?? undefined),
    ...(shape ? { shape, subShares: subShareDoc(map, shape, acronyms) } : {}),
    ratingVersion: RATING_VERSION,
    updatedAt: now,
  };
};

/**
 * @function catalogRows
 * @param meta {CatalogMeta} the beatmap's names and status
 * @param rated {RatedMap} its ratings
 * @param now {Date} the write time
 * @returns {CatalogRow[]} NM and HD rows, plus HR and DT when rated
 */
export const catalogRows = (meta: CatalogMeta, rated: RatedMap, now: Date): CatalogRow[] => [
  row(meta, "NM", rated.NM, rated.shape, now),
  row(meta, "HD", rated.NM, rated.shape, now),
  ...(rated.HR ? [row(meta, "HR", rated.HR, rated.shape, now)] : []),
  ...(rated.DT ? [row(meta, "DT", rated.DT, rated.shape, now)] : []),
];
