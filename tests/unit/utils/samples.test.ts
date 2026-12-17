/**
 * @file tests/unit/utils/samples.test.ts
 * @desc The cache key, rosu-pp numbers to a MapDemand, and an osu! score to a Sample.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import type { OsuScore } from "@haruhimemoe/osu/shapes";
import { describe, expect, it } from "vitest";
import { demandKey, type RosuNumbers, toMapDemand, toSample } from "@/utils/samples";

const numbers = (over: Partial<RosuNumbers> = {}): RosuNumbers => ({
  stars: 6.2,
  aim: 3.1,
  speed: 2.6,
  flashlight: undefined,
  sliderFactor: 0.98,
  speedNoteCount: 410.5,
  ar: 10.33,
  od: 10.08,
  cs: 4,
  bpm: 180,
  clockRate: 1.5,
  objects: 612,
  lengthSec: 88.2,
  ...over,
});

const score = (over: Partial<OsuScore> = {}): OsuScore => ({
  id: 5,
  userId: 12231334,
  beatmapId: 77,
  ruleset: "osu",
  mods: [{ acronym: "hd" }, { acronym: "DT" }, { acronym: "CL" }],
  accuracy: 0.9837,
  maxCombo: 250,
  statistics: { great: 500, ok: 10, miss: 1 },
  maximumStatistics: null,
  rank: "A",
  pp: 520,
  totalScore: 1,
  legacyTotalScore: 1,
  passed: true,
  perfectCombo: false,
  endedAt: "2026-03-25T10:00:00Z",
  weightedPp: null,
  beatmap: null,
  beatmapset: null,
  user: null,
  ...over,
});

describe("demandKey", () => {
  it("sorts acronyms, uppercases them and drops mods that don't change difficulty", () => {
    expect(demandKey(77, [{ acronym: "dt" }, { acronym: "HD" }, { acronym: "CL" }])).toBe(
      "77:DT,HD",
    );
    expect(demandKey(77, [])).toBe("77:");
  });

  it("keeps changed settings, in a stable order", () => {
    const a = demandKey(1, [
      { acronym: "DT", settings: { speed_change: 1.3, adjust_pitch: true } },
    ]);
    const b = demandKey(1, [
      { acronym: "DT", settings: { adjust_pitch: true, speed_change: 1.3 } },
    ]);
    expect(a).toBe(b);
    expect(a).not.toBe(demandKey(1, [{ acronym: "DT" }]));
  });
});

describe("toMapDemand", () => {
  it("fills missing parts and scales BPM by the clock rate", () => {
    expect(toMapDemand(numbers())).toEqual({
      stars: 6.2,
      aim: 3.1,
      speed: 2.6,
      flashlight: 0,
      sliderFactor: 0.98,
      speedNoteCount: 410.5,
      ar: 10.33,
      od: 10.08,
      cs: 4,
      bpm: 270,
      lengthSec: 88.2,
      objects: 612,
    });
  });

  it("clamps out-of-range values and treats a bad clock rate as 1", () => {
    const map = toMapDemand(numbers({ sliderFactor: 1.2, ar: 14, cs: -1, clockRate: 0 }));
    expect(map).toMatchObject({ sliderFactor: 1, ar: 13, cs: 0, bpm: 180 });
  });

  it("refuses a map with no objects, length or BPM", () => {
    expect(toMapDemand(numbers({ objects: 0 }))).toBeNull();
    expect(toMapDemand(numbers({ lengthSec: 0 }))).toBeNull();
    expect(toMapDemand(numbers({ bpm: 0 }))).toBeNull();
  });
});

describe("toSample", () => {
  const map = toMapDemand(numbers());
  if (!map) throw new Error("fixture");

  it("maps a score", () => {
    expect(toSample(score(), "best", map, 260)).toEqual({
      scoreId: 5,
      beatmapId: 77,
      mods: ["HD", "DT", "CL"],
      source: "best",
      playedAt: "2026-03-25T10:00:00Z",
      accuracy: 0.9837,
      misses: 1,
      combo: 250,
      maxCombo: 260,
      passed: true,
      map,
    });
  });

  it("reads no misses as 0 and refuses other rulesets and a missing max combo", () => {
    expect(toSample(score({ statistics: {} }), "pinned", map, 260)?.misses).toBe(0);
    expect(toSample(score({ ruleset: "taiko" }), "best", map, 260)).toBeNull();
    expect(toSample(score(), "best", map, 0)).toBeNull();
  });
});
