/**
 * @file tests/integration/services/enslow-source.test.ts
 * @desc The enslow score DB source: maps sv2db rows to osu!'s score shape (negated ids, mods
 *       without null settings), pages newest first by event id until a short page or the cap,
 *       and is done at once when the DB isn't configured.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { ENSLOW_MAX_SCORES, ENSLOW_PAGE } from "@/constants/enslow";
import {
  createEnslowSource,
  type EnslowQuery,
  type EnslowRow,
  toEnslowScore,
} from "@/services/score-sources/enslow";

const row = (eventId: number, over: Partial<EnslowRow> = {}): EnslowRow => ({
  event_id: eventId,
  beatmap_id: 77,
  rank: "S",
  total_score: 900_000,
  legacy_total_score: null,
  accuracy: 0.97,
  max_combo: 500,
  great: 400,
  ok: 10,
  meh: null,
  miss: 1,
  mods_settings: [
    { acronym: "HD", settings: null },
    { acronym: "DT", settings: { speed_change: 1.3 } },
  ],
  passed: 1,
  is_perfect_combo: 0,
  ended_at: new Date("2023-11-11T12:14:47Z"),
  beatmapset_id: 7,
  version: "Insane",
  sr: 5.2,
  title: "Song",
  artist: "Artist",
  title_unicode: null,
  artist_unicode: null,
  creator: "Mapper",
  ...over,
});

const ctx = { beforeCall: async () => true, covered: new Set<number>() };

describe("toEnslowScore", () => {
  it("maps a row to osu!'s shape", () => {
    const score = toEnslowScore(row(575), 42);
    expect(score.id).toBe(-575);
    expect(score.userId).toBe(42);
    expect(score.mods).toEqual([
      { acronym: "HD" },
      { acronym: "DT", settings: { speed_change: 1.3 } },
    ]);
    expect(score.statistics).toEqual({ great: 400, ok: 10, meh: 0, miss: 1 });
    expect(score.passed).toBe(true);
    expect(score.endedAt).toBe("2023-11-11T12:14:47.000Z");
    expect(score.beatmap?.starRating).toBe(5.2);
    expect(score.beatmapset?.title).toBe("Song");
  });

  it("survives junk mods, unknown ranks and a missing set", () => {
    const score = toEnslowScore(row(1, { mods_settings: "NF", rank: "?", title: null }), 42);
    expect(score.mods).toEqual([]);
    expect(score.rank).toBe("F");
    expect(score.beatmapset).toBeNull();
  });
});

describe("enslowSource", () => {
  it("is done at once when not configured", async () => {
    const source = createEnslowSource(
      async () => [row(1)],
      () => false,
    );
    expect(await source.step(42, null, ctx)).toMatchObject({ scores: [], done: true });
  });

  it("pages older scores from the last event id until a short page", async () => {
    const asked: (number | null)[] = [];
    const query: EnslowQuery = async (_id, before, limit) => {
      asked.push(before);
      const top = before ?? 10_000;
      const size = before === null ? limit : 3;
      return Array.from({ length: size }, (_, i) => row(top - 1 - i));
    };
    const source = createEnslowSource(query, () => true);
    const first = await source.step(42, null, ctx);
    expect(first.done).toBe(false);
    expect(first.scores).toHaveLength(ENSLOW_PAGE);
    const second = await source.step(42, first.cursor, ctx);
    expect(asked).toEqual([null, 10_000 - ENSLOW_PAGE]);
    expect(second.scores).toHaveLength(3);
    expect(second.done).toBe(true);
  });

  it("stops at the cap", async () => {
    const query: EnslowQuery = async (_id, before, limit) =>
      Array.from({ length: limit }, (_, i) => row((before ?? 1e9) - 1 - i));
    const source = createEnslowSource(query, () => true);
    let cursor = null;
    let total = 0;
    for (let i = 0; i < 50; i++) {
      const step = await source.step(42, cursor, ctx);
      total += step.scores.length;
      cursor = step.cursor;
      if (step.done) break;
    }
    expect(total).toBe(ENSLOW_MAX_SCORES);
  });
});
