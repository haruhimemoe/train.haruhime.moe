/**
 * @file tests/integration/services/catalog.test.ts
 * @desc runCatalog against a mocked osu! search: resumes from the saved cursor, never rates a
 *       stored map twice, stops at the download cap without losing the page, and stops when
 *       the "catalog" budget runs out with the cursor saved.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { setupMsw } from "@haruhimemoe/next-kit/testing";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { RATING_VERSION } from "@/constants/catalog";
import { OSU_SEARCH_URL, OSU_TOKEN_URL } from "@/constants/osu";
import { getDb } from "@/lib/db";
import { resetSearchToken } from "@/lib/osu-search";
import { runCatalog } from "@/services/catalog";
import { fakeRater, setOf } from "../../helpers/catalog";
import { setupTestDb } from "../../helpers/db";

setupTestDb();

/** Pages by incoming cursor ("" = first). */
let pages: Record<string, { beatmapsets: unknown[]; cursor_string: string | null }> = {};
let searched: string[] = [];

setupMsw(
  http.post(OSU_TOKEN_URL, () => HttpResponse.json({ access_token: "t", expires_in: 86_400 })),
  http.get(OSU_SEARCH_URL, ({ request }) => {
    const cursor = new URL(request.url).searchParams.get("cursor_string") ?? "";
    searched.push(cursor);
    return HttpResponse.json(pages[cursor] ?? { beatmapsets: [], cursor_string: null });
  }),
);

beforeEach(() => {
  resetSearchToken();
  searched = [];
  pages = {
    "": { beatmapsets: [setOf(1, [11, 12]), setOf(2, [21])], cursor_string: "p2" },
    p2: { beatmapsets: [setOf(3, [31, 32])], cursor_string: null },
  };
});

describe("runCatalog", () => {
  it("resumes from the saved cursor and never re-rates a stored map", async () => {
    const first = fakeRater();
    const a = await runCatalog({ status: "ranked", maxCalls: 1, rate: first.rate });
    expect(a).toMatchObject({ processed: 3, rated: 3, cursor: "p2", done: false });
    const second = fakeRater();
    const b = await runCatalog({ status: "ranked", maxCalls: 5, rate: second.rate });
    expect(searched).toEqual(["", "p2"]);
    expect(second.rated).toEqual([31, 32]);
    expect(b).toMatchObject({ rated: 2, cursor: null, done: true });
    const rows = getDb().collection("map_catalog");
    expect(await rows.countDocuments({})).toBe(5 * 4);
    expect(await rows.findOne({ _id: "11:HD" as never })).toMatchObject({
      bucket: "HD",
      mods: ["HD"],
    });
    expect(await rows.findOne({ _id: "11:DT" as never })).toMatchObject({
      stars: 6,
      status: "ranked",
    });

    // Walked to the end: nothing happens until the rewalk delay passes.
    const third = await runCatalog({ status: "ranked", rate: fakeRater().rate });
    expect(third).toMatchObject({ processed: 0, done: true });
    const later = fakeRater();
    const fourth = await runCatalog({
      status: "ranked",
      rate: later.rate,
      now: new Date(Date.now() + 2 * 86_400_000),
    });
    expect(later.rated).toEqual([]);
    expect(fourth).toMatchObject({ skipped: 5, done: true });
  });

  it("re-rates a map osu! updated since it was stored, and skips maps that fail", async () => {
    await runCatalog({ status: "ranked", maxCalls: 1, rate: fakeRater().rate });
    const set = setOf(1, [11, 12]);
    const changed = set.beatmaps[0];
    if (changed) changed.last_updated = "2026-06-01T00:00:00Z";
    pages[""] = { beatmapsets: [set, setOf(2, [21])], cursor_string: "p2" };
    await getDb().collection("catalog_cursor").deleteMany({});
    const tried: number[] = [];
    const failing = async (id: number) => {
      tried.push(id);
      return null;
    };
    const run = await runCatalog({ status: "ranked", maxCalls: 1, rate: failing });
    expect(tried).toEqual([11]);
    expect(run).toMatchObject({ processed: 3, rated: 0, skipped: 3 });
  });

  it("writes sub-skill shares, and rates stored maps without them again (backfill)", async () => {
    await runCatalog({ status: "ranked", maxCalls: 1, rate: fakeRater().rate });
    const rows = getDb().collection("map_catalog");
    const row = await rows.findOne({ _id: "11:NM" as never });
    expect(row?.subShares?.aim?.jumps).toBeGreaterThan(0.3);
    await rows.updateMany({ beatmapId: 12 }, { $unset: { subShares: "" } });
    await getDb().collection("catalog_cursor").deleteMany({});
    const again = fakeRater();
    await runCatalog({ status: "ranked", maxCalls: 1, rate: again.rate });
    expect(again.rated).toEqual([12]);
  });

  it("walks a finished status again and re-rates rows from an older rating version", async () => {
    await runCatalog({ status: "ranked", maxCalls: 1, rate: fakeRater().rate });
    const rows = getDb().collection("map_catalog");
    expect(await rows.findOne({ _id: "11:NM" as never })).toMatchObject({
      ratingVersion: RATING_VERSION,
    });
    await rows.updateMany({ beatmapId: 11 }, { $unset: { ratingVersion: "" } });
    await getDb()
      .collection("catalog_cursor")
      .updateOne(
        { _id: "ranked" as never },
        { $set: { done: true }, $unset: { ratingVersion: "" } },
      );
    const again = fakeRater();
    await runCatalog({ status: "ranked", maxCalls: 1, rate: again.rate });
    expect(again.rated).toEqual([11]);
  });

  it("stops at the download cap and searches the cut page again", async () => {
    const one = fakeRater();
    const cut = await runCatalog({ status: "ranked", maxDownloads: 2, rate: one.rate });
    expect(one.rated).toEqual([11, 12]);
    expect(cut).toMatchObject({ cursor: null, done: false });
    const two = fakeRater();
    await runCatalog({ status: "ranked", maxCalls: 1, rate: two.rate });
    expect(searched).toEqual(["", ""]);
    expect(two.rated).toEqual([21]);
  });

  it("stops when the catalog budget runs out, keeping the cursor", async () => {
    pages = {};
    for (let i = 0; i < 30; i++)
      pages[i === 0 ? "" : `c${i}`] = { beatmapsets: [], cursor_string: `c${i + 1}` };
    const run = await runCatalog({ status: "loved", maxCalls: 40, rate: fakeRater().rate });
    expect(searched).toHaveLength(20);
    expect(run).toMatchObject({ done: false, cursor: "c20" });
    expect(
      await getDb()
        .collection("catalog_cursor")
        .findOne({ _id: "loved" as never }),
    ).toMatchObject({
      cursor: "c20",
      done: false,
    });
  });
});
