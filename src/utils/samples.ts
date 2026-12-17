/**
 * @file src/utils/samples.ts
 * @desc The seam between osu! and @haruhimemoe/analysis: the key a map's difficulty is cached
 *       under (beatmap id plus the mods that change difficulty), rosu-pp's numbers to a
 *       MapDemand, and an osu! score to a Sample. Pure, so it's unit tested.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import type { MapDemand, Sample, Source } from "@haruhimemoe/analysis";
import type { OsuMod, OsuScore } from "@haruhimemoe/osu/shapes";

/** Mods that never change a map's difficulty, left out of the cache key. */
const NO_DIFFICULTY = new Set(["CL", "NF", "SD", "PF", "SO", "TD", "MR", "AC", "BG", "MU"]);

/**
 * @function demandKey
 * @param beatmapId {number} the difficulty
 * @param mods {readonly OsuMod[]} the score's mods
 * @returns {string} "<id>:<ACRONYMS>" with the acronyms sorted, plus each mod's settings when
 *          changed (a custom DT rate), so the same difficulty is computed once
 */
export const demandKey = (beatmapId: number, mods: readonly OsuMod[]): string => {
  const parts = mods
    .filter((m) => !NO_DIFFICULTY.has(m.acronym.toUpperCase()))
    .map((m) => {
      const settings = m.settings ? JSON.stringify(Object.entries(m.settings).sort()) : "";
      return `${m.acronym.toUpperCase()}${settings}`;
    })
    .sort();
  return `${beatmapId}:${parts.join(",")}`;
};

/** What the difficulty step works out for one map and mods. */
export type RosuNumbers = {
  stars: number;
  aim: number | undefined;
  speed: number | undefined;
  flashlight: number | undefined;
  sliderFactor: number | undefined;
  speedNoteCount: number | undefined;
  ar: number;
  od: number;
  cs: number;
  bpm: number;
  clockRate: number;
  objects: number;
  lengthSec: number;
};

/**
 * @function toMapDemand
 * @param n {RosuNumbers} rosu-pp's attributes, the map's BPM and the play length
 * @returns {MapDemand | null} the map after mods, BPM at the clock rate; null for a map with
 *          no hit objects or no length
 */
export const toMapDemand = (n: RosuNumbers): MapDemand | null => {
  if (n.objects <= 0 || !(n.lengthSec > 0) || !(n.bpm > 0)) return null;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  return {
    stars: Math.max(0, n.stars),
    aim: Math.max(0, n.aim ?? 0),
    speed: Math.max(0, n.speed ?? 0),
    flashlight: Math.max(0, n.flashlight ?? 0),
    sliderFactor: clamp(n.sliderFactor ?? 1, 0, 1),
    speedNoteCount: Math.max(0, n.speedNoteCount ?? 0),
    ar: clamp(n.ar, -10, 13),
    od: clamp(n.od, -10, 13),
    cs: clamp(n.cs, 0, 10),
    bpm: n.bpm * (n.clockRate > 0 ? n.clockRate : 1),
    lengthSec: n.lengthSec,
    objects: Math.round(n.objects),
  };
};

/**
 * @function toSample
 * @param score {OsuScore} an osu! standard score
 * @param source {Source} which list it came from
 * @param map {MapDemand} its map after the score's mods
 * @param maxCombo {number} the map's max combo (from the score's beatmap, or rosu-pp)
 * @returns {Sample | null} the analysis input; null for a score that isn't osu! standard or a
 *          map without a max combo
 */
export const toSample = (
  score: OsuScore,
  source: Source,
  map: MapDemand,
  maxCombo: number,
): Sample | null => {
  if (score.ruleset !== "osu" || !(maxCombo > 0)) return null;
  return {
    scoreId: score.id,
    beatmapId: score.beatmapId,
    mods: score.mods.map((m) => m.acronym.toUpperCase()),
    source,
    playedAt: score.endedAt,
    accuracy: Math.min(1, Math.max(0, score.accuracy)),
    misses: Math.max(0, Math.round(score.statistics.miss ?? 0)),
    combo: Math.max(0, score.maxCombo),
    maxCombo,
    passed: score.passed,
    map,
  };
};
