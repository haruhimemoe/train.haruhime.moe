/**
 * @file tests/helpers/catalog.ts
 * @desc Catalog fixtures: a rated map, a search page of beatmapsets, and a fake rater that
 *       counts what it rates (so tests never download or run rosu-pp).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { MapDemand } from "@haruhimemoe/analysis";
import type { RateMap } from "@/services/catalog-rate";

export const demandOf = (over: Partial<MapDemand> = {}): MapDemand => ({
  stars: 5,
  aim: 2.6,
  speed: 2.1,
  flashlight: 0,
  sliderFactor: 0.97,
  speedNoteCount: 300,
  ar: 9,
  od: 8,
  cs: 4,
  bpm: 180,
  lengthSec: 120,
  objects: 500,
  ...over,
});

export const setOf = (id: number, beatmapIds: number[], status = "ranked") => ({
  id,
  artist: `artist${id}`,
  title: `title${id}`,
  creator: `mapper${id}`,
  status,
  beatmaps: beatmapIds.map((b) => ({
    id: b,
    mode: "osu",
    version: `diff${b}`,
    difficulty_rating: 5,
    total_length: 120,
    bpm: 180,
    ar: 9,
    accuracy: 8,
    cs: 4,
    checksum: null,
    last_updated: "2026-01-01T00:00:00Z",
  })),
});

/** A jump-heavy map shape the fake rater gives every map. */
export const SHAPE = {
  jumpShare: 0.6,
  flowShare: 0.1,
  sliderShare: 0.2,
  sharpShare: 0.3,
  burstShare: 0.1,
  streamShare: 0,
  deathShare: 0,
  longestRun: 6,
  rhythmChange: 0.1,
};

export const fakeRater = () => {
  const rated: number[] = [];
  const rate: RateMap = async (beatmapId) => {
    rated.push(beatmapId);
    return {
      NM: demandOf({ stars: 4 + (beatmapId % 10) / 10 }),
      HR: demandOf({ stars: 4.5, ar: 10 }),
      DT: demandOf({ stars: 6, bpm: 270 }),
      shape: SHAPE,
    };
  };
  return { rated, rate };
};
