/**
 * @file tests/unit/utils/period-calendar.test.ts
 * @desc Period month grids (Monday first, days outside the period blank), shading, totals and
 *       focus split, and days left.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { calendarMonths, daysLeft, dayTotals, level, periodTotals } from "@/utils/period-calendar";

const sessions = [
  { date: "2026-12-30", minutes: 60, focus: "aim" },
  { date: "2026-12-30", minutes: 30, focus: "aim.jumps" },
  { date: "2027-01-02", minutes: 30, focus: "aim" },
];

describe("calendarMonths", () => {
  it("lays out each month the period touches from Monday", () => {
    const months = calendarMonths("2026-12-29", "2027-01-03", dayTotals(sessions));
    expect(months.map((m) => m.month)).toEqual(["2026-12", "2027-01"]);
    const dec = months[0]?.weeks ?? [];
    expect(dec.every((w) => w.length === 7)).toBe(true);
    // Dec 1 2026 is a Tuesday: the first cell is blank, and days before the 29th too.
    expect(dec[0]?.[0]).toBeNull();
    const cells = dec.flat().filter((c) => c !== null);
    expect(cells.map((c) => c.day)).toEqual(["2026-12-29", "2026-12-30", "2026-12-31"]);
    expect(cells[1]).toMatchObject({ minutes: 90, sessions: 2, level: 4 });
    const jan = (months[1]?.weeks ?? []).flat().filter((c) => c !== null);
    expect(jan.find((c) => c.day === "2027-01-02")).toMatchObject({ minutes: 30, level: 2 });
  });
});

describe("level", () => {
  it("shades by quarter of the busiest day", () => {
    expect(level(0, 90)).toBe(0);
    expect(level(1, 90)).toBe(1);
    expect(level(45, 90)).toBe(2);
    expect(level(90, 90)).toBe(4);
    expect(level(10, 0)).toBe(0);
  });
});

describe("periodTotals and daysLeft", () => {
  it("adds minutes, sessions and days, and splits by focus", () => {
    const totals = periodTotals(sessions);
    expect(totals).toMatchObject({ minutes: 120, sessions: 3, days: 2 });
    expect(totals.focus).toEqual([
      { focus: "aim", minutes: 90, share: 0.75 },
      { focus: "aim.jumps", minutes: 30, share: 0.25 },
    ]);
    expect(periodTotals([]).focus).toEqual([]);
  });

  it("counts today as left and stops at 0", () => {
    expect(daysLeft("2026-12-31", "2026-12-31")).toBe(1);
    expect(daysLeft("2027-01-02", "2026-12-31")).toBe(3);
    expect(daysLeft("2026-12-01", "2026-12-31")).toBe(0);
  });
});
