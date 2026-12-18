/**
 * @file tests/unit/lib/osu-search.test.ts
 * @desc searchBeatmapsets: the gate is asked before the call, the token is fetched once and
 *       reused, the query carries status and cursor, a bad page is refused.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { setupMsw, TEST_OSU_APP_ENV } from "@haruhimemoe/next-kit/testing";
import { HttpResponse, http } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OSU_SEARCH_URL, OSU_TOKEN_URL } from "@/constants/osu";
import { resetSearchToken, searchBeatmapsets } from "@/lib/osu-search";

const calls = { token: 0, search: [] as URL[] };
const set = {
  id: 1,
  artist: "a",
  title: "t",
  creator: "m",
  status: "loved",
  beatmaps: [
    {
      id: 10,
      mode: "osu",
      version: "Insane",
      difficulty_rating: 5.1,
      total_length: 120,
      bpm: 180,
      ar: 9,
      accuracy: 8,
      cs: 4,
    },
  ],
};
let page: Record<string, unknown> = { beatmapsets: [set], cursor_string: "next" };

setupMsw(
  http.post(OSU_TOKEN_URL, () => {
    calls.token++;
    return HttpResponse.json({ access_token: "tok", expires_in: 86_400 });
  }),
  http.get(OSU_SEARCH_URL, ({ request }) => {
    calls.search.push(new URL(request.url));
    return HttpResponse.json(page);
  }),
);

beforeEach(() => {
  for (const [key, value] of Object.entries(TEST_OSU_APP_ENV)) vi.stubEnv(key, value);
  resetSearchToken();
  calls.token = 0;
  calls.search = [];
  page = { beatmapsets: [set], cursor_string: "next" };
});
afterEach(() => vi.unstubAllEnvs());

describe("searchBeatmapsets", () => {
  it("searches osu! standard by status from the cursor, reusing one token", async () => {
    const first = await searchBeatmapsets({ status: "loved" }, async () => true);
    expect(first).toMatchObject({ cursor: "next", sets: [{ id: 1 }] });
    await searchBeatmapsets({ status: "loved", cursor: "next" }, async () => true);
    expect(calls.token).toBe(1);
    expect(calls.search[0]?.searchParams.get("s")).toBe("loved");
    expect(calls.search[0]?.searchParams.get("m")).toBe("0");
    expect(calls.search[1]?.searchParams.get("cursor_string")).toBe("next");
  });

  it("makes no call when the gate says no", async () => {
    await expect(searchBeatmapsets({ status: "ranked" }, async () => false)).rejects.toMatchObject({
      code: "budget",
    });
    expect(calls.search).toHaveLength(0);
  });

  it("refuses an unreadable page and reads a missing cursor as the end", async () => {
    page = { nope: true };
    await expect(searchBeatmapsets({ status: "ranked" }, async () => true)).rejects.toMatchObject({
      code: "bad_response",
    });
    page = { beatmapsets: [], cursor_string: null };
    expect(await searchBeatmapsets({ status: "ranked" }, async () => true)).toEqual({
      sets: [],
      cursor: null,
    });
  });
});
