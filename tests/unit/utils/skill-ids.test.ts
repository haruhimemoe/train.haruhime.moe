/**
 * @file tests/unit/utils/skill-ids.test.ts
 * @desc Stored data under analysis 0.2's skill ids reads under 0.3's: renamed ids move, ids
 *       with no home drop out, and current ids pass through.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { SkillIndex } from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import {
  categoryAliases,
  currentAdjustments,
  currentCategory,
  currentGoals,
  currentId,
  currentIndexValues,
} from "@/utils/skill-ids";

describe("currentId", () => {
  it("keeps current ids, maps old ones and drops the rest", () => {
    expect(currentId("aim.jumps")).toBe("aim.jumps");
    expect(currentId("speed")).toBe("tapping");
    expect(currentId("stamina.sustained")).toBe("tapping.stamina");
    expect(currentId("precision.sharpAngles")).toBe("aim.sharpAngles");
    expect(currentId("accuracy.rhythm")).toBe("tech.rhythmChanges");
    expect(currentId("tapping.deathstreams")).toBe("tapping.stamina");
    expect(currentId("precision.smallCs")).toBe("precision");
    expect(currentId("other")).toBeNull();
    expect(currentId("other", ["other"])).toBe("other");
  });

  it("dedupes goals that map to the same id", () => {
    expect(currentGoals(["stamina", "stamina.sustained", "speed", "bogus"])).toEqual([
      "tapping.stamina",
      "tapping",
    ]);
  });
});

describe("currentAdjustments", () => {
  it("moves the speed claim to tapping and drops stamina and accuracy", () => {
    expect(
      currentAdjustments({ claims: { aim: "strong", speed: "weak", accuracy: "average" } }),
    ).toEqual({ claims: { aim: "strong", tapping: "weak" } });
  });
});

describe("currentIndexValues", () => {
  it("rebuilds old snapshots under current skills", () => {
    const old = {
      index: {
        stars: 5,
        skills: { aim: { index: 50, confidence: 1 }, speed: { index: 40, confidence: 1 } },
      } as unknown as SkillIndex,
      subIndex: { "speed.streams": 30, "accuracy.od": 20, "aim.flow": 10 },
    };
    const next = currentIndexValues(old);
    expect(next?.index.skills).toEqual({
      aim: { index: 50, confidence: 1 },
      tapping: { index: 40, confidence: 1 },
      reading: null,
      alt: null,
      tech: null,
      precision: null,
    });
    expect(next?.subIndex).toEqual({
      "tapping.streams": 30,
      "precision.highOd": 20,
      "aim.flow": 10,
    });
  });
});

describe("currentCategory", () => {
  it("reads old classes as the class that took their maps", () => {
    expect(currentCategory("speed")).toBe("tapping");
    expect(currentCategory("mixed")).toBe("mixed");
    expect(currentCategory("nope")).toBeNull();
    expect(categoryAliases("tapping")).toEqual(["tapping", "speed", "stamina"]);
  });
});
