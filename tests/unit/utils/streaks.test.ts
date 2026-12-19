/**
 * @file tests/unit/utils/streaks.test.ts
 * @desc Day math and streaks across month, year and DST edges (unit runs in
 *       America/Los_Angeles), and today in a zone.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { addDays, dayIn, daysBetween, isDay, streaks } from "@/utils/streaks";

describe("day math", () => {
  it("knows real days", () => {
    expect(isDay("2026-12-19")).toBe(true);
    expect(isDay("2028-02-29")).toBe(true);
    expect(isDay("2026-02-29")).toBe(false);
    expect(isDay("2026-1-01")).toBe(false);
  });

  it("steps over month, year and DST changes by whole days", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09");
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02");
    expect(daysBetween("2026-03-07", "2026-03-10")).toBe(3);
    expect(daysBetween("2026-10-31", "2026-11-02")).toBe(2);
    expect(daysBetween("2026-12-19", "2026-12-18")).toBe(-1);
  });

  it("reads today in a zone", () => {
    const at = new Date("2026-12-19T06:00:00Z");
    expect(dayIn("UTC", at)).toBe("2026-12-19");
    expect(dayIn("America/Los_Angeles", at)).toBe("2026-12-18");
  });
});

describe("streaks", () => {
  it("is zero with no sessions", () => {
    expect(streaks([], "2026-12-19")).toEqual({ current: 0, longest: 0 });
  });

  it("counts a run across a month end and a DST change", () => {
    const days = ["2026-10-30", "2026-10-31", "2026-11-01", "2026-11-02"];
    expect(streaks(days, "2026-11-02")).toEqual({ current: 4, longest: 4 });
  });

  it("keeps the current run alive until a day is missed", () => {
    const days = ["2026-03-07", "2026-03-08", "2026-03-09"];
    expect(streaks(days, "2026-03-10").current).toBe(3);
    expect(streaks(days, "2026-03-11").current).toBe(0);
  });

  it("finds the longest run apart from the current one, ignoring repeats and future days", () => {
    const days = [
      "2026-12-01",
      "2026-12-02",
      "2026-12-02",
      "2026-12-03",
      "2026-12-18",
      "2026-12-19",
      "2026-12-25",
    ];
    expect(streaks(days, "2026-12-19")).toEqual({ current: 2, longest: 3 });
  });
});
