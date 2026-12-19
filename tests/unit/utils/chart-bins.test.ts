/**
 * @file tests/unit/utils/chart-bins.test.ts
 * @desc Length re-binning with the 10m+ bin, weeks from the first play or months, and the busiest cell.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { PlayTimes } from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import { busiest, lengthBars, playBars } from "@/utils/chart-bins";

const play = (playedAt: string) => ({ playedAt, mods: [], stars: 5, lengthSec: 90, beatmapId: 1 });

describe("lengthBars", () => {
  it("puts a 70 minute marathon in 10m+ and keeps 11 bins", () => {
    const bars = lengthBars(
      [
        { from: 0, to: 60, count: 30 },
        { from: 120, to: 180, count: 5 },
        { from: 600, to: 660, count: 1 },
        { from: 4200, to: 4260, count: 1 },
      ],
      "10m+",
    );
    expect(bars).toHaveLength(11);
    expect(bars[0]).toEqual({ label: "0-1m", short: "0m", count: 30 });
    expect(bars[2]?.count).toBe(5);
    expect(bars[10]).toEqual({ label: "10m+", short: "10m+", count: 2 });
  });
});

describe("playBars", () => {
  const now = new Date("2026-12-19T12:00:00Z");
  const opts = { timeZone: "UTC", now };

  it("drops the empty weeks before the first play", () => {
    const perWeek = Array.from({ length: 26 }, (_, i) => ({
      weekStart: `2026-W${i}`,
      plays: i >= 10 && i % 2 === 0 ? 3 : 0,
    }));
    const result = playBars(perWeek, [], opts);
    expect(result.unit).toBe("week");
    expect(result.bars[0]?.label).toBe("2026-W10");
    expect(result.bars).toHaveLength(16);
  });

  it("switches to months when few weeks have plays", () => {
    const perWeek = [{ weekStart: "2026-12-14", plays: 2 }];
    const plays: PlayTimes = [
      play("2026-09-03T10:00:00Z"),
      play("2026-12-01T10:00:00Z"),
      play("2026-12-02T10:00:00Z"),
      play("2024-01-01T10:00:00Z"),
    ];
    const result = playBars(perWeek, plays, opts);
    expect(result.unit).toBe("month");
    expect(result.bars.map((b) => [b.label, b.count])).toEqual([
      ["2026-09", 1],
      ["2026-10", 0],
      ["2026-11", 0],
      ["2026-12", 2],
    ]);
  });

  it("counts months in the player's zone and is empty with no recent play", () => {
    const late = playBars([], [play("2026-11-30T23:30:00Z")], { timeZone: "Asia/Tokyo", now });
    expect(late.bars[0]).toMatchObject({ label: "2026-12", count: 1 });
    expect(playBars([], [play("2020-01-01T00:00:00Z")], opts).bars).toEqual([]);
  });
});

describe("busiest", () => {
  it("names the fullest cell, or null for an empty grid", () => {
    const grid = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    expect(busiest(grid)).toBeNull();
    (grid[4] as number[])[21] = 6;
    (grid[1] as number[])[3] = 2;
    expect(busiest(grid)).toEqual({ day: 4, hour: 21, count: 6 });
  });
});
