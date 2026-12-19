/**
 * @file tests/unit/utils/training-fit.test.ts
 * @desc Fitting a pool: slots in pool order, FM read as the better of NM and HD, unrated maps kept without a fit, and the plan keyed by slot.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { type MapDemand, type Profile, SKILLS, type SkillRead } from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import { fitTrainingPool, sortSlots } from "@/utils/training-fit";

const read = (rating: number): SkillRead => ({
  rating,
  peak: rating,
  spread: 0,
  outliers: 0,
  confidence: 1,
  samples: 20,
  claim: null,
  stars: 0,
});

const profile: Profile = {
  skills: Object.fromEntries(
    SKILLS.map((s) => [s, read(s === "aim" ? 3 : 10)]),
  ) as Profile["skills"],
  buckets: {},
  used: 20,
  excluded: 0,
};

const map = (aim: number): MapDemand => ({
  stars: 6,
  aim,
  speed: 0,
  flashlight: 0,
  sliderFactor: 1,
  speedNoteCount: 0,
  ar: 0,
  od: 0,
  cs: 0,
  bpm: 180,
  lengthSec: 120,
  objects: 500,
});

describe("fitTrainingPool", () => {
  it("orders slots, picks FM's easier choice and leaves unrated maps without a fit", () => {
    const demands: Record<string, MapDemand> = {
      "1:": map(3.1),
      "2:HD": map(3.05),
      "3:": map(3.3),
      "3:HD": map(2.9),
    };
    const pool = fitTrainingPool(
      profile,
      [
        { slot: "FM1", beatmapId: 3 },
        { slot: "TB", beatmapId: 4 },
        { slot: "HD1", beatmapId: 2 },
        { slot: "NM1", beatmapId: 1 },
      ],
      (id, mods) => demands[`${id}:${mods.join("")}`],
    );
    expect(pool.rows.map((r) => r.slot)).toEqual(["NM1", "HD1", "FM1", "TB"]);
    const fm = pool.rows[2];
    expect(fm?.mods).toEqual(["HD"]);
    expect(fm?.fit?.bottleneck).toBe("aim");
    expect(pool.rows[3]).toEqual({ slot: "TB", beatmapId: 4, mods: [], stars: null, fit: null });
    expect(pool.plan.aim?.map((f) => f.key)).toEqual(["FM1", "HD1", "NM1"]);
  });

  it("sorts slot numbers within a group", () => {
    expect(sortSlots([{ slot: "NM10" }, { slot: "NM2" }]).map((s) => s.slot)).toEqual([
      "NM2",
      "NM10",
    ]);
  });
});
