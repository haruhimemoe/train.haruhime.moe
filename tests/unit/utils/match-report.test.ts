/**
 * @file tests/unit/utils/match-report.test.ts
 * @desc buildMatchReport: costs equal matchCosts (Bathbot pinned by hand on a 1v1), warmups change them, team totals and map wins; the page's option and match id parsing.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { matchCosts } from "@haruhimemoe/osu/match";
import { describe, expect, it } from "vitest";
import { buildMatchReport, readMatchInput, readReportOptions } from "@/utils/match-report";
import { makeMatch } from "../../helpers/match";

const ONE_V_ONE = makeMatch([
  [
    { userId: 1, score: 300_000 },
    { userId: 2, score: 100_000 },
  ],
  [
    { userId: 1, score: 300_000 },
    { userId: 2, score: 100_000 },
  ],
]);

describe("buildMatchReport", () => {
  it("pins Bathbot on a 1v1 and matches matchCosts", () => {
    const report = buildMatchReport(ONE_V_ONE, { formula: "bathbot", warmups: 0 });
    expect(report.team).toBe(false);
    expect(report.teams).toBeNull();
    // (1.5 + 0.5) x 1.5^1 and (0.5 + 0.5) x 1.5^1
    expect(report.rows.map((r) => [r.name, r.cost, r.wins, r.played])).toEqual([
      ["p1", 3, 2, 2],
      ["p2", 1.5, 0, 2],
    ]);
    const costs = matchCosts(ONE_V_ONE, { formula: "bathbot" });
    for (const row of report.rows) expect(row.cost).toBe(costs.get(row.userId));
  });

  it("leaves warmups out", () => {
    const report = buildMatchReport(ONE_V_ONE, { formula: "bathbot", warmups: 1 });
    expect(report.games).toBe(1);
    expect(report.rows.map((r) => r.cost)).toEqual([2, 1]);
  });

  it("matches every formula's output", () => {
    for (const formula of ["osuplus", "flashlight", "elitebotix"] as const) {
      const costs = matchCosts(ONE_V_ONE, { formula });
      const report = buildMatchReport(ONE_V_ONE, { formula, warmups: 0 });
      for (const row of report.rows) expect(row.cost).toBe(costs.get(row.userId));
    }
  });

  it("totals red and blue in team vs", () => {
    const game = [
      { userId: 1, score: 400_000, team: "red" as const },
      { userId: 2, score: 300_000, team: "red" as const },
      { userId: 3, score: 200_000, team: "blue" as const },
      { userId: 4, score: 100_000, team: "blue" as const },
    ];
    const report = buildMatchReport(makeMatch([game, game, game]), {
      formula: "bathbot",
      warmups: 0,
    });
    expect(report.team).toBe(true);
    expect(report.rows.map((r) => [r.userId, r.team])).toEqual([
      [1, "red"],
      [2, "red"],
      [3, "blue"],
      [4, "blue"],
    ]);
    expect(report.teams?.red).toMatchObject({ players: 2, wins: 3 });
    expect(report.teams?.blue).toMatchObject({ players: 2, wins: 0 });
    const red = report.rows.filter((r) => r.team === "red").map((r) => r.cost);
    expect(report.teams?.red.meanCost).toBeCloseTo(red.reduce((s, c) => s + c, 0) / 2);
  });
});

describe("readReportOptions", () => {
  it("defaults to Bathbot and clamps warmups", () => {
    expect(readReportOptions({})).toEqual({ formula: "bathbot", warmups: 0 });
    expect(readReportOptions({ formula: "nope", warmups: "x" })).toEqual({
      formula: "bathbot",
      warmups: 0,
    });
    expect(readReportOptions({ formula: "flashlight", warmups: "99" })).toEqual({
      formula: "flashlight",
      warmups: 10,
    });
    expect(readReportOptions({ warmups: "-3" }).warmups).toBe(0);
  });
});

describe("readMatchInput", () => {
  it("reads ids and mp links, refuses the rest", () => {
    expect(readMatchInput("123456")).toBe(123456);
    expect(readMatchInput(" https://osu.ppy.sh/mp/42 ")).toBe(42);
    expect(readMatchInput("https://osu.ppy.sh/community/matches/7")).toBe(7);
    expect(readMatchInput("https://example.com/mp/42")).toBeNull();
    expect(readMatchInput("")).toBeNull();
    expect(readMatchInput(undefined)).toBeNull();
  });
});
