/**
 * @file tests/unit/utils/team-draft.test.ts
 * @desc Draft URL steps round-trip and drop bad, repeated, unknown and reserved steps; players
 *       per map by team size; pool mods read as acronyms.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { formatSteps, isReserved, modAcronyms, parseSteps, perMapFor } from "@/utils/team-draft";

const SLOTS = ["NM1", "NM2", "HD1", "DT1", "TB"];

describe("parseSteps and formatSteps", () => {
  it("round-trip valid steps", () => {
    const raw = "us-ban-NM1,them-pick-DT1";
    const steps = parseSteps(raw, SLOTS);
    expect(steps).toEqual([
      { side: "us", action: "ban", key: "NM1" },
      { side: "them", action: "pick", key: "DT1" },
    ]);
    expect(parseSteps(formatSteps(steps), SLOTS)).toEqual(steps);
  });

  it("drops invalid, unknown, repeated and reserved steps", () => {
    const raw =
      "us-ban-NM1,x-ban-NM2,us-steal-NM2,us-pick-ZZ9,them-ban-nm1,us-pick-TB,them-pick-hd1,,junk";
    expect(parseSteps(raw, SLOTS)).toEqual([
      { side: "us", action: "ban", key: "NM1" },
      { side: "them", action: "pick", key: "HD1" },
    ]);
    expect(parseSteps(undefined, SLOTS)).toEqual([]);
  });
});

describe("perMapFor", () => {
  it("is 2 from four players, else 1", () => {
    expect(perMapFor(2)).toBe(1);
    expect(perMapFor(3)).toBe(1);
    expect(perMapFor(4)).toBe(2);
    expect(perMapFor(8)).toBe(2);
  });
});

describe("isReserved", () => {
  it("is true for tiebreaker slots only", () => {
    expect(isReserved("TB")).toBe(true);
    expect(isReserved("tb1")).toBe(true);
    expect(isReserved("NM1")).toBe(false);
  });
});

describe("modAcronyms", () => {
  it("splits joined mods and leaves slot names out", () => {
    expect(modAcronyms("HDHR")).toEqual(["HD", "HR"]);
    expect(modAcronyms(["hd", "DT"])).toEqual(["HD", "DT"]);
    expect(modAcronyms("NM")).toEqual([]);
    expect(modAcronyms(["FM", "TB"])).toEqual([]);
  });
});
