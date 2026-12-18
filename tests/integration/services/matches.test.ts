/**
 * @file tests/integration/services/matches.test.ts
 * @desc loadMatch: a finished match is read from osu! once, then served from match_cache with zero calls; an unfinished one is read again after a minute; a missing match is not-found; a spent budget is busy.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { OsuApiError } from "@haruhimemoe/osu";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadMatch } from "@/services/matches";
import { setupTestDb } from "../../helpers/db";
import { makeMatch } from "../../helpers/match";

const getMatch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/osu", async () => {
  const { OsuApiError: ApiError } = await import("@haruhimemoe/osu");
  return {
    OsuApiError: ApiError,
    osuBudget: { gate: () => async () => true },
    getOsuClient: () => ({ getMatch }),
  };
});

setupTestDb();

const GAME = [
  { userId: 1, score: 300_000 },
  { userId: 2, score: 100_000 },
];
const NOW = new Date("2026-12-18T12:00:00Z");
const later = (ms: number) => new Date(NOW.getTime() + ms);

beforeEach(() => getMatch.mockReset());

describe("loadMatch", () => {
  it("caches a finished match: the second read makes no osu! call", async () => {
    getMatch.mockResolvedValue({ match: makeMatch([GAME], { id: 5 }), complete: true });
    const first = await loadMatch(5, "ip:test", NOW);
    expect(first).toMatchObject({ status: "ok", finished: true });
    const second = await loadMatch(5, "ip:test", later(86_400_000));
    expect(second).toMatchObject({ status: "ok", finished: true });
    expect(getMatch).toHaveBeenCalledTimes(1);
    expect(getMatch.mock.calls[0]?.[1]).toMatchObject({ maxPages: 10 });
  });

  it("reads an unfinished match again after a minute", async () => {
    getMatch.mockResolvedValue({
      match: makeMatch([GAME], { id: 6, ended: false }),
      complete: true,
    });
    await loadMatch(6, "ip:test", NOW);
    await loadMatch(6, "ip:test", later(30_000));
    expect(getMatch).toHaveBeenCalledTimes(1);
    expect(await loadMatch(6, "ip:test", later(61_000))).toMatchObject({ finished: false });
    expect(getMatch).toHaveBeenCalledTimes(2);
  });

  it("treats a match cut short as unfinished", async () => {
    getMatch.mockResolvedValue({ match: makeMatch([GAME], { id: 8 }), complete: false });
    expect(await loadMatch(8, "ip:test", NOW)).toMatchObject({ finished: false });
  });

  it("answers not-found and busy", async () => {
    getMatch.mockResolvedValueOnce(null);
    expect(await loadMatch(7, "ip:test", NOW)).toEqual({ status: "not-found" });
    getMatch.mockRejectedValueOnce(new OsuApiError("budget", "no"));
    expect(await loadMatch(7, "ip:test", NOW)).toEqual({ status: "busy" });
  });

  it("serves a stale copy when the budget is spent", async () => {
    getMatch.mockResolvedValueOnce({
      match: makeMatch([GAME], { id: 9, ended: false }),
      complete: true,
    });
    await loadMatch(9, "ip:test", NOW);
    getMatch.mockRejectedValueOnce(new OsuApiError("budget", "no"));
    expect(await loadMatch(9, "ip:test", later(120_000))).toMatchObject({ status: "ok" });
  });
});
