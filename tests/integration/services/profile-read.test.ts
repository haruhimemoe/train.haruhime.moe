/**
 * @file tests/integration/services/profile-read.test.ts
 * @desc The profile read path when osu! can't be asked: a player with stored scores and a read
 *       job still gets a profile with the read status; an unknown one is busy. No osu! call is
 *       made either way.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it, vi } from "vitest";
import { getProfileWithSamples } from "@/services/profile";
import { noteRead } from "@/services/read-view";
import { saveScores } from "@/services/scores";
import { setupTestDb } from "../../helpers/db";
import { scoreOn, storeMaps } from "../../helpers/scores";

const osu = vi.hoisted(() => ({ calls: 0 }));

vi.mock("@/lib/osu", async (original) => ({
  ...(await original<typeof import("@/lib/osu")>()),
  getOsuClient: () => ({
    getUser: async () => {
      osu.calls++;
      return null;
    },
  }),
}));

setupTestDb();

const NOW = new Date("2026-12-19T12:00:00Z");

describe("getProfileWithSamples without osu!", () => {
  it("builds from stored scores for a known player and is busy for an unknown one", async () => {
    const ids = Array.from({ length: 12 }, (_, i) => 200 + i);
    await storeMaps(ids);
    const player = { osuId: 7, username: "Stored", avatarUrl: null, countryCode: null };
    await saveScores(
      7,
      ids.map((id) => ({
        score: { ...scoreOn(id, id), endedAt: "2026-12-10T10:00:00Z" },
        source: "best",
      })),
      { now: NOW, keepSource: false },
    );
    await noteRead(player, { scores: 12, mapsRated: 12, mapsTotal: 12 }, NOW);
    const result = await getProfileWithSamples("stored", null, NOW);
    expect(result.status).not.toBe("busy");
    if (result.status === "ok" || result.status === "no-scores") {
      expect(result.user.osuId).toBe(7);
      expect(result.read.scores).toBe(12);
    }
    expect(await getProfileWithSamples("nobody", null, NOW)).toEqual({ status: "busy" });
    expect(osu.calls).toBe(0);
  });
});
