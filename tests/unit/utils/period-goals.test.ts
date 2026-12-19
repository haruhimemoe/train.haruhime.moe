/**
 * @file tests/unit/utils/period-goals.test.ts
 * @desc Goal values off a snapshot (skills and sub-skills), their change, and label keys.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { goalDeltas, goalMessageKey, type IndexValues } from "@/utils/period-goals";

const snap = (aim: number | null, jumps: number | null): IndexValues => ({
  index: {
    stars: 5,
    skills: {
      aim: aim === null ? null : { index: aim, confidence: 1 },
      speed: null,
      stamina: null,
      accuracy: null,
      reading: null,
      precision: null,
    },
  },
  subIndex: { "aim.jumps": jumps },
});

describe("goalDeltas", () => {
  it("reads skills and sub-skills and rounds the change", () => {
    expect(goalDeltas(["aim", "aim.jumps"], snap(40.4, 30), snap(46.6, 35.2))).toEqual([
      { goal: "aim", start: 40, now: 47, delta: 7 },
      { goal: "aim.jumps", start: 30, now: 35, delta: 5 },
    ]);
  });

  it("leaves unknown values and missing snapshots null", () => {
    expect(goalDeltas(["aim", "speed", "aim.flow"], null, snap(50, null))).toEqual([
      { goal: "aim", start: null, now: 50, delta: null },
      { goal: "speed", start: null, now: null, delta: null },
      { goal: "aim.flow", start: null, now: null, delta: null },
    ]);
  });
});

describe("goalMessageKey", () => {
  it("maps ids to label keys", () => {
    expect(goalMessageKey("aim")).toBe("skill.aim");
    expect(goalMessageKey("aim.jumps")).toBe("sub.aim.jumps");
    expect(goalMessageKey("other")).toBe("other");
  });
});
