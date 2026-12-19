/**
 * @file tests/unit/utils/skill-index.test.ts
 * @desc Skill index axes, the sub-skill check, the stamina short-map note and the aria summary.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  type SkillIndex,
  SUB_SKILL_IDS,
  type SubSkill,
  type SubSkillRead,
} from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import {
  hasSubIndex,
  indexSummary,
  skillAxes,
  staminaNote,
  subSkillAxes,
} from "@/utils/skill-index";

const index: SkillIndex = {
  stars: 5,
  skills: {
    aim: { index: 60, confidence: 0.8 },
    speed: { index: 40, confidence: 0.5 },
    stamina: null,
    accuracy: { index: 50, confidence: 0.9 },
    reading: { index: 55, confidence: 0.7 },
    precision: { index: 45, confidence: 0.4 },
  },
};

const subs = (indexed: Partial<Record<SubSkill, number>>): Record<SubSkill, SubSkillRead> =>
  Object.fromEntries(
    SUB_SKILL_IDS.map((id) => [
      id,
      { rating: 1, index: indexed[id] ?? null, samples: indexed[id] ? 4 : 1, drivers: [] },
    ]),
  ) as unknown as Record<SubSkill, SubSkillRead>;

const map = (lengthSec: number) => ({ map: { lengthSec } }) as never;

describe("skillAxes", () => {
  it("keeps skill order and turns unread skills into gaps", () => {
    const axes = skillAxes(index);
    expect(axes.map((a) => a.key)).toEqual([
      "aim",
      "speed",
      "stamina",
      "accuracy",
      "reading",
      "precision",
    ]);
    expect(axes[2]).toMatchObject({ index: null, confidence: null });
    expect(axes[0]).toMatchObject({ index: 60, confidence: 0.8 });
  });
});

describe("sub-skills", () => {
  it("needs at least one indexed sub-skill", () => {
    expect(hasSubIndex(null)).toBe(false);
    expect(hasSubIndex(subs({}))).toBe(false);
    expect(hasSubIndex(subs({ "speed.streams": 30 }))).toBe(true);
  });

  it("groups axes by parent", () => {
    const axes = subSkillAxes(subs({ "aim.flow": 70 }));
    expect(axes).toHaveLength(SUB_SKILL_IDS.length);
    expect(axes.find((a) => a.key === "aim.flow")).toMatchObject({
      parent: "aim",
      index: 70,
      samples: 4,
    });
    const parents = axes.map((a) => a.parent);
    expect(parents.filter((p, i) => p !== parents[i - 1])).toHaveLength(6);
  });
});

describe("staminaNote", () => {
  it("says whether short maps were left out of stamina", () => {
    expect(staminaNote([])).toBeNull();
    expect(staminaNote([map(90), map(60)])).toBeNull();
    expect(staminaNote([map(90), map(45)])).toBe("some");
    expect(staminaNote([map(30), map(59)])).toBe("all");
  });
});

describe("indexSummary", () => {
  it("names each axis and its index or the gap", () => {
    expect(
      indexSummary(
        [
          { label: "Aim", index: 62 },
          { label: "Stamina", index: null },
        ],
        "not enough plays",
      ),
    ).toBe("Aim 62, Stamina not enough plays");
  });
});
