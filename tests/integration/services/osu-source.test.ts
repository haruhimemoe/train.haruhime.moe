/**
 * @file tests/integration/services/osu-source.test.ts
 * @desc The osu! score source: pages most played (osu! standard only) into a queue, then asks
 *       for the player's scores on each map not covered, filling in the map the per-map list
 *       leaves out, and stops with the budget error when the gate says no.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { setupMsw } from "@haruhimemoe/next-kit/testing";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OSU_TOKEN_URL } from "@/constants/osu";
import { resetSearchToken } from "@/lib/osu-search";
import { osuSource } from "@/services/score-sources/osu";

const asked = vi.hoisted(() => ({ maps: [] as number[] }));

vi.mock("@/lib/osu", async (original) => ({
  ...(await original<typeof import("@/lib/osu")>()),
  getOsuClient: () => ({
    getBeatmapUserScores: async (
      beatmapId: number,
      _user: number,
      { beforeCall }: { beforeCall: () => Promise<boolean> },
    ) => {
      const { OsuApiError } = await import("@haruhimemoe/osu");
      if (!(await beforeCall())) throw new OsuApiError("budget", "spent");
      asked.maps.push(beatmapId);
      const { scoreOn: make } = await import("../../helpers/scores");
      return [make(beatmapId * 10, beatmapId), { ...make(1, beatmapId), ruleset: "taiko" }];
    },
  }),
}));

const row = (id: number, mode = "osu") => ({
  beatmap_id: id,
  count: 3,
  beatmap: { beatmapset_id: id * 10, version: "Insane", difficulty_rating: 5, mode },
  beatmapset: { title: "Song", artist: "Artist", creator: "Mapper" },
});

setupMsw(
  http.post(OSU_TOKEN_URL, () => HttpResponse.json({ access_token: "t", expires_in: 86_400 })),
  http.get("https://osu.ppy.sh/api/v2/users/:id/beatmapsets/most_played", () =>
    HttpResponse.json([row(1), row(2, "mania"), row(3)]),
  ),
);

beforeEach(() => {
  resetSearchToken();
  asked.maps = [];
});

const yes = async () => true;

describe("osuSource", () => {
  it("reads most played, then each uncovered map's scores with the map filled in", async () => {
    const covered = new Set([1]);
    const first = await osuSource.step(9, null, { beforeCall: yes, covered });
    expect(first).toMatchObject({ done: false, scores: [], left: 2 });
    expect(first.cursor).toMatchObject({ phase: "map_scores", at: 0 });
    const second = await osuSource.step(9, first.cursor, { beforeCall: yes, covered });
    expect(asked.maps).toEqual([3]);
    expect(second.checked).toEqual([3]);
    expect(second.scores).toHaveLength(1);
    expect(second.scores[0]).toMatchObject({
      source: "other",
      score: {
        id: 30,
        beatmap: { beatmapId: 3, version: "Insane" },
        beatmapset: { title: "Song" },
      },
    });
    const third = await osuSource.step(9, second.cursor, { beforeCall: yes, covered });
    expect(third).toMatchObject({ done: true, cursor: null });
  });

  it("throws the budget error without calling when the gate refuses", async () => {
    await expect(
      osuSource.step(9, null, { beforeCall: async () => false, covered: new Set() }),
    ).rejects.toMatchObject({ code: "budget" });
    const queue = [
      {
        id: 4,
        setId: 40,
        version: "x",
        stars: 4,
        checksum: null,
        title: "",
        artist: "",
        creator: "",
      },
    ];
    await expect(
      osuSource.step(
        9,
        { phase: "map_scores", at: 0, queue },
        { beforeCall: async () => false, covered: new Set() },
      ),
    ).rejects.toMatchObject({ code: "budget" });
    expect(asked.maps).toEqual([]);
  });
});
