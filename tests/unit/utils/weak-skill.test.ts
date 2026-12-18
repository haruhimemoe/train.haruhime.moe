/**
 * @file tests/unit/utils/weak-skill.test.ts
 * @desc The weak skill pick: lowest rating among confident skills, the star window from NM or
 *       the most played other bucket, and only playable or stretch fits kept.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { fitMap, type Profile, SKILLS, type SkillRead } from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import { practiceFits, starWindow, weakSkill } from "@/utils/weak-skill";
import { demandOf } from "../../helpers/catalog";

const read = (rating: number, confidence = 0.8): SkillRead => ({
  rating,
  peak: rating,
  spread: 0,
  outliers: 0,
  confidence,
  samples: 10,
  claim: null,
});

const profileOf = (
  over: Partial<Record<(typeof SKILLS)[number], SkillRead>> = {},
  buckets: Profile["buckets"] = {},
): Profile => ({
  skills: Object.fromEntries(SKILLS.map((s) => [s, over[s] ?? read(5)])) as Profile["skills"],
  buckets,
  used: 10,
  excluded: 0,
});

const bucket = (stars: number, count: number) => ({
  count,
  stars,
  accuracy: 0.97,
  lastPlayed: "2026-12-01",
});

describe("weakSkill", () => {
  it("picks the lowest rated skill the profile is sure about", () => {
    expect(weakSkill(profileOf({ speed: read(2), aim: read(1, 0.1) }))).toBe("speed");
    expect(weakSkill(profileOf(Object.fromEntries(SKILLS.map((s) => [s, read(0)]))))).toBeNull();
  });
});

describe("starWindow", () => {
  it("prefers NM, else the most played of HD, HR and DT", () => {
    expect(starWindow(profileOf({}, { NM: bucket(5, 3), DT: bucket(6, 50) }))).toEqual({
      bucket: "NM",
      min: 4.6,
      max: 5.4,
    });
    expect(starWindow(profileOf({}, { HR: bucket(5, 3), DT: bucket(6, 50) }))?.bucket).toBe("DT");
    expect(starWindow(profileOf({}, { EZ: bucket(3, 9) }))).toBeNull();
  });
});

describe("practiceFits", () => {
  it("keeps playable and stretch maps in order, up to the limit", () => {
    const map = demandOf();
    const asked = fitMap(profileOf(), { key: "x", map }).load;
    // Scale every rating so the same map lands at a chosen load.
    const at = (load: number) =>
      profileOf(Object.fromEntries(SKILLS.map((s) => [s, read((5 * asked) / load)])));
    const candidates = [{ key: "a", map, mods: [] }];
    expect(practiceFits(at(1), candidates, 10).map((f) => f.key)).toEqual(["a"]);
    expect(practiceFits(at(1.1), candidates, 10)).toHaveLength(1);
    expect(practiceFits(at(0.5), candidates, 10)).toEqual([]);
    expect(practiceFits(at(2), candidates, 10)).toEqual([]);
    expect(practiceFits(at(1), [...candidates, { key: "b", map, mods: [] }], 1)).toHaveLength(1);
  });
});
