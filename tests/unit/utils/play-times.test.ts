/**
 * @file tests/unit/utils/play-times.test.ts
 * @desc Insights helpers: samples to PlayTimes, the tz cookie, ?skill=, chart geometry, and playFrequency on PlayTimes across a DST change.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { playFrequency, type Sample } from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import { level, linePoints, resolveTimeZone, skillParam, toPlayTimes } from "@/utils/play-times";

const sample = (scoreId: number, playedAt: string): Sample => ({
  scoreId,
  beatmapId: 100 + scoreId,
  mods: ["HD"],
  source: "best",
  playedAt,
  accuracy: 0.98,
  misses: 0,
  combo: 500,
  maxCombo: 500,
  passed: true,
  map: {
    stars: 6.2,
    aim: 3,
    speed: 2.5,
    flashlight: 0,
    sliderFactor: 0.95,
    speedNoteCount: 300,
    ar: 9.5,
    od: 9,
    cs: 4,
    bpm: 200,
    lengthSec: 150,
    objects: 800,
  },
});

describe("toPlayTimes", () => {
  it("joins mappers by scoreId and leaves unknown ones out", () => {
    const plays = toPlayTimes(
      [sample(1, "2026-03-01T00:00:00Z"), sample(2, "2026-03-02T00:00:00Z")],
      [
        { scoreId: 1, mapper: "Sotarks" },
        { scoreId: 2, mapper: "" },
      ],
    );
    expect(plays[0]).toMatchObject({
      mapper: "Sotarks",
      stars: 6.2,
      lengthSec: 150,
      beatmapId: 101,
    });
    expect(plays[1]).not.toHaveProperty("mapper");
  });

  it("counts plays in local hours across the spring DST change", () => {
    // 2026-03-08 02:00 PST jumps to 03:00 PDT. 09:30Z is 01:30 PST; 10:30Z is 03:30 PDT.
    const plays = toPlayTimes(
      [sample(1, "2026-03-08T09:30:00Z"), sample(2, "2026-03-08T10:30:00Z")],
      [],
    );
    const f = playFrequency(plays, {
      timeZone: resolveTimeZone("America/Los_Angeles"),
      now: new Date("2026-03-09T00:00:00Z"),
    });
    expect(f.byWeekdayHour[6]?.[1]).toBe(1);
    expect(f.byWeekdayHour[6]?.[2]).toBe(0);
    expect(f.byWeekdayHour[6]?.[3]).toBe(1);
  });
});

describe("resolveTimeZone", () => {
  it("keeps a real zone and falls back to UTC", () => {
    expect(resolveTimeZone("Europe/Warsaw")).toBe("Europe/Warsaw");
    expect(resolveTimeZone("Not/AZone")).toBe("UTC");
    expect(resolveTimeZone(undefined)).toBe("UTC");
    expect(resolveTimeZone("x".repeat(65))).toBe("UTC");
  });
});

describe("skillParam", () => {
  it("accepts a skill and defaults to aim", () => {
    expect(skillParam("reading")).toBe("reading");
    expect(skillParam("toString")).toBe("aim");
    expect(skillParam(undefined)).toBe("aim");
  });
});

describe("linePoints", () => {
  it("puts the lowest value at the bottom and the highest at the top", () => {
    expect(linePoints([1, 3], 100, 50, 0)).toBe("0.0,50.0 100.0,0.0");
  });

  it("centres a single or flat series and handles none", () => {
    expect(linePoints([2], 100, 50)).toBe("50.0,25.0");
    expect(linePoints([2, 2], 100, 50, 0)).toBe("0.0,25.0 100.0,25.0");
    expect(linePoints([], 100, 50)).toBe("");
  });
});

describe("level", () => {
  it("scales counts to 0..4", () => {
    expect(level(0, 10)).toBe(0);
    expect(level(1, 10)).toBe(1);
    expect(level(10, 10)).toBe(4);
    expect(level(3, 0)).toBe(0);
  });
});
