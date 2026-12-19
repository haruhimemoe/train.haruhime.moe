/**
 * @file src/services/catalog-rate.ts
 * @desc Rates one catalog beatmap: one .osu download, then rosu-pp at NM, HR and DT. A map that
 *       fails to download or isn't osu! standard rates as null and is skipped. The same
 *       download gives the map's shape, for sub-skill shares.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import type { MapDemand } from "@haruhimemoe/analysis";
import type { OsuMod } from "@haruhimemoe/osu/shapes";
import { computeDifficulty } from "@/lib/difficulty";
import { fetchOsuFile } from "@/lib/osu-files";
import type { RatedMap } from "@/utils/catalog-rows";
import { mapShape } from "@/utils/map-shape";
import { toMapDemand } from "@/utils/samples";

/** Rates a beatmap from its id and checksum. */
export type RateMap = (beatmapId: number, checksum: string | null) => Promise<RatedMap | null>;

const at = (bytes: Uint8Array, mods: readonly OsuMod[]): MapDemand | null => {
  const difficulty = computeDifficulty(bytes, mods);
  return difficulty ? toMapDemand(difficulty.numbers) : null;
};

/**
 * @function rateCatalogMap
 * @param beatmapId {number} the difficulty
 * @param checksum {string | null} its MD5 from the search page
 * @returns {Promise<RatedMap | null>} the NM, HR and DT ratings; null when the map can't be
 *          rated
 */
export const rateCatalogMap: RateMap = async (beatmapId, checksum) => {
  try {
    const bytes = await fetchOsuFile(beatmapId, checksum);
    if (!bytes) return null;
    const difficulty = computeDifficulty(bytes, []);
    const NM = difficulty ? toMapDemand(difficulty.numbers) : null;
    if (!difficulty || !NM) return null;
    return {
      NM,
      HR: at(bytes, [{ acronym: "HR" }]),
      DT: at(bytes, [{ acronym: "DT" }]),
      shape: mapShape(new TextDecoder().decode(bytes), difficulty.numbers.bpm),
    };
  } catch (error) {
    console.error(`[catalog] ${beatmapId}`, error);
    return null;
  }
};
