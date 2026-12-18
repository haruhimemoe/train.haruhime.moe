/**
 * @file src/utils/catalog-rows.ts
 * @desc Turns one rated beatmap into its map_catalog rows: NM, HD (the NM rating, classified
 *       with HD's reading boost), HR and DT, each with its skill class from classifyMap.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { type Bucket, classifyMap, type MapClass, type MapDemand } from "@haruhimemoe/analysis";
import type { CatalogMods } from "@/constants/catalog";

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
  sourceUpdated: string | null;
  updatedAt: Date;
};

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

/** A beatmap's ratings: NM always, HR and DT when they worked out. */
export type RatedMap = { NM: MapDemand; HR: MapDemand | null; DT: MapDemand | null };

/**
 * @function catalogId
 * @param beatmapId {number} the difficulty
 * @param mods {CatalogMods} the mod set
 * @returns {string} the row's _id, "<beatmapId>:<mods>"
 */
export const catalogId = (beatmapId: number, mods: CatalogMods): string => `${beatmapId}:${mods}`;

const row = (meta: CatalogMeta, mods: CatalogMods, map: MapDemand, now: Date): CatalogRow => {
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
    class: classifyMap(map, acronyms),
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
  row(meta, "NM", rated.NM, now),
  row(meta, "HD", rated.NM, now),
  ...(rated.HR ? [row(meta, "HR", rated.HR, now)] : []),
  ...(rated.DT ? [row(meta, "DT", rated.DT, now)] : []),
];
