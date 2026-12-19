/**
 * @file src/services/demands.ts
 * @desc Each map's difficulty after mods, cached in map_demands by demandKey (beatmap id plus
 *       the mods that change difficulty). A map not cached yet is fetched from osu! and worked
 *       out with rosu-pp, a few at a time and at most MAX_NEW_MAPS_PER_PROFILE per call, so a
 *       first visit stays bounded; the rest wait for the next visit. Maps that fail are skipped.
 *       Rows under RATING_VERSION are still used; background reads (refreshStale) redo them
 *       with whatever room is left, so page views never wait on them.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { MapDemand, MapShape } from "@haruhimemoe/analysis";
import type { OsuMod } from "@haruhimemoe/osu/shapes";
import { RATING_VERSION } from "@/constants/catalog";
import { MAP_DEMANDS_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { MAX_NEW_MAPS_PER_PROFILE, OSU_FILE_CONCURRENCY } from "@/constants/osu";
import { connectedDb } from "@/lib/db";
import { computeDifficulty } from "@/lib/difficulty";
import { fetchOsuFile } from "@/lib/osu-files";
import { mapShape } from "@/utils/map-shape";
import { toMapDemand } from "@/utils/samples";

/** A cached map: its difficulty, max combo and (rows rated since sub-skills) its shape. */
export type DemandRow = {
  _id: string;
  map: MapDemand;
  maxCombo: number;
  shape?: MapShape;
  /** RATING_VERSION of the shape; rows under it are worked out again when there's room. */
  ratingVersion?: number;
  computedAt: Date;
};

/** One map to look up. */
export type DemandWant = {
  key: string;
  beatmapId: number;
  mods: readonly OsuMod[];
  checksum: string | null;
};

/** The maps found, how many are left for a later visit, and how many were downloaded now. */
export type DemandLookup = { found: Map<string, DemandRow>; pending: number; tried: number };

const compute = async (want: DemandWant): Promise<DemandRow | null> => {
  try {
    const bytes = await fetchOsuFile(want.beatmapId, want.checksum);
    if (!bytes) return null;
    const difficulty = computeDifficulty(bytes, want.mods);
    const map = difficulty ? toMapDemand(difficulty.numbers) : null;
    if (!difficulty || !map) return null;
    const shape = mapShape(new TextDecoder().decode(bytes), difficulty.numbers.bpm);
    return {
      _id: want.key,
      map,
      maxCombo: difficulty.maxCombo,
      ...(shape ? { shape } : {}),
      ratingVersion: RATING_VERSION,
      computedAt: new Date(),
    };
  } catch (error) {
    console.error(`[demands] ${want.key}`, error);
    return null;
  }
};

/**
 * @function getDemands
 * @param wants {readonly DemandWant[]} the maps, one per key
 * @param maxNew {number} the most maps worked out now (default MAX_NEW_MAPS_PER_PROFILE)
 * @param options {{ refreshStale?: boolean }} redo rows under RATING_VERSION too (background)
 * @returns {Promise<DemandLookup>} the cached and newly computed maps by key, and how many
 *          weren't tried this time
 */
export const getDemands = async (
  wants: readonly DemandWant[],
  maxNew: number = MAX_NEW_MAPS_PER_PROFILE,
  options: { refreshStale?: boolean } = {},
): Promise<DemandLookup> => {
  const db = await connectedDb();
  const rows = db.collection<DemandRow>(MAP_DEMANDS_COLLECTION);
  const unique = [...new Map(wants.map((w) => [w.key, w])).values()];
  const cached = await rows
    .find({ _id: { $in: unique.map((w) => w.key) } }, { maxTimeMS: QUERY_TIME_MS })
    .toArray();
  const found = new Map(cached.map((row) => [row._id, row]));
  const missing = unique.filter((w) => !found.has(w.key));
  // Rows from an older rating stay usable; background reads redo them after the missing ones.
  const stale = unique.filter((w) => {
    if (!options.refreshStale) return false;
    const row = found.get(w.key);
    return row !== undefined && (row.ratingVersion ?? 0) < RATING_VERSION;
  });
  const now = [...missing, ...stale].slice(0, Math.max(0, maxNew));
  for (let i = 0; i < now.length; i += OSU_FILE_CONCURRENCY) {
    const batch = await Promise.all(now.slice(i, i + OSU_FILE_CONCURRENCY).map(compute));
    for (const row of batch) {
      if (!row) continue;
      found.set(row._id, row);
      await rows.replaceOne({ _id: row._id }, row, { upsert: true });
    }
  }
  return {
    found,
    pending: Math.max(0, missing.length - now.length),
    tried: now.length,
  };
};
