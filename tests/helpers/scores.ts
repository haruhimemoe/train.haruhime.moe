/**
 * @file tests/helpers/scores.ts
 * @desc Score and stored-map builders for the read job tests.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { OsuScore } from "@haruhimemoe/osu/shapes";
import { MAP_DEMANDS_COLLECTION } from "@/constants/db";
import { getDb } from "@/lib/db";
import { demandOf } from "./catalog";

/**
 * @function scoreOn
 * @param id {number} score id
 * @param beatmapId {number} the map (no mods)
 * @returns {OsuScore} a passed osu! standard score
 */
export const scoreOn = (id: number, beatmapId: number): OsuScore => ({
  id,
  userId: 1,
  beatmapId,
  ruleset: "osu",
  mods: [],
  accuracy: 0.97,
  maxCombo: 300,
  statistics: { great: 300, miss: 0 },
  maximumStatistics: null,
  rank: "S",
  pp: null,
  totalScore: 1,
  legacyTotalScore: null,
  passed: true,
  perfectCombo: false,
  endedAt: "2026-12-01T10:00:00Z",
  weightedPp: null,
  beatmap: null,
  beatmapset: null,
  user: null,
});

/**
 * @function storeMaps
 * @param ids {number[]} beatmaps to store as rated at NM
 * @returns {Promise<void>} map_demands rows, so nothing is downloaded
 */
export const storeMaps = async (ids: number[]): Promise<void> => {
  if (ids.length === 0) return;
  await getDb()
    .collection(MAP_DEMANDS_COLLECTION)
    .insertMany(
      ids.map((id) => ({
        _id: `${id}:` as never,
        map: demandOf(),
        maxCombo: 300,
        computedAt: new Date(),
      })),
    );
};
