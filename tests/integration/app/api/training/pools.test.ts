/**
 * @file tests/integration/app/api/training/pools.test.ts
 * @desc Training pool routes: save (401, cross-site, bad paste, 20-pool cap), delete (401, 403 for
 *       another player's pool, 404), practice refresh (permissions, recent maps skipped, a spent
 *       budget keeps what was checked and says partial), and account delete removing pools and practice.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { OsuApiError } from "@haruhimemoe/osu";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as REFRESH } from "@/app/api/training/pools/[id]/refresh/route";
import { DELETE } from "@/app/api/training/pools/[id]/route";
import { POST } from "@/app/api/training/pools/route";
import { MAX_SAVED_POOLS } from "@/constants/training";
import { deleteOwned } from "@/services/owned";
import { getPractice } from "@/services/practice";
import { listPools, readPoolInput, savePool } from "@/services/training-pools";
import { setupTestDb } from "../../../../helpers/db";
import { apiRequest, CROSS_SITE, createCast, params } from "../../../../helpers/requests";

const osu = vi.hoisted(() => ({ calls: 0, budget: Number.POSITIVE_INFINITY }));

vi.mock("@/lib/osu", async (original) => ({
  ...(await original<typeof import("@/lib/osu")>()),
  getOsuClient: () => ({
    getBeatmapUserScores: async (beatmapId: number) => {
      if (osu.calls >= osu.budget) throw new OsuApiError("budget", "spent");
      osu.calls += 1;
      return [
        {
          totalScore: beatmapId * 1000,
          accuracy: 0.98,
          mods: [{ acronym: "HD" }],
          endedAt: new Date(Date.now() + 1000).toISOString(),
        },
      ];
    },
  }),
}));

setupTestDb();

beforeEach(() => {
  osu.calls = 0;
  osu.budget = Number.POSITIVE_INFINITY;
});

const TEXT = "NM1 101\nHD1 102\nDT1 103";

const save = (cookie: string | null, body: unknown, headers = {}) =>
  POST(apiRequest("POST", "/api/training/pools", cookie, body, headers));
const remove = (cookie: string | null, id: string, headers = {}) =>
  DELETE(
    apiRequest("DELETE", `/api/training/pools/${id}`, cookie, undefined, headers),
    params({ id }),
  );
const refresh = (cookie: string | null, id: string, headers = {}) =>
  REFRESH(
    apiRequest("POST", `/api/training/pools/${id}/refresh`, cookie, undefined, headers),
    params({ id }),
  );

const saved = async (osuId: number) => {
  const input = await readPoolInput(TEXT, "Pool");
  if (!input.ok) throw new Error("bad input");
  const pool = await savePool(osuId, input, new Date(Date.now() - 60_000));
  if (!pool) throw new Error("full");
  return pool;
};

describe("POST /api/training/pools", () => {
  it("saves a paste for the signed-in player and reports bad lines", async () => {
    const { owner } = await createCast();
    const response = await save(owner.cookie, { pool: `${TEXT}\nXX1 5`, name: "OWC QF" });
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.errors).toEqual([{ line: 4, reason: "XX isn't a slot group." }]);
    const [pool] = await listPools(owner.osuId);
    expect(pool).toMatchObject({ _id: body.id, name: "OWC QF", source: "text" });
    expect(pool?.maps).toHaveLength(3);
  });

  it("refuses a visitor, another site, a paste with no maps and a 21st pool", async () => {
    const { owner } = await createCast();
    expect((await save(null, { pool: TEXT })).status).toBe(401);
    expect((await save(owner.cookie, { pool: TEXT }, CROSS_SITE)).status).toBe(403);
    expect((await save(owner.cookie, { pool: TEXT, extra: 1 })).status).toBe(400);
    expect((await save(owner.cookie, { pool: "nothing here" })).status).toBe(400);
    for (let i = 0; i < MAX_SAVED_POOLS; i++) await saved(owner.osuId);
    expect((await save(owner.cookie, { pool: TEXT })).status).toBe(409);
  });
});

describe("DELETE /api/training/pools/[id]", () => {
  it("lets only the owner delete, with its practice", async () => {
    const { owner, other } = await createCast();
    const pool = await saved(owner.osuId);
    expect((await refresh(owner.cookie, pool._id)).status).toBe(200);
    expect((await remove(null, pool._id)).status).toBe(401);
    expect((await remove(owner.cookie, pool._id, CROSS_SITE)).status).toBe(403);
    expect((await remove(other.cookie, pool._id)).status).toBe(403);
    expect((await remove(owner.cookie, "missing")).status).toBe(404);
    expect((await remove(owner.cookie, pool._id)).status).toBe(204);
    expect(await listPools(owner.osuId)).toEqual([]);
    expect((await getPractice(pool._id)).size).toBe(0);
  });
});

describe("POST /api/training/pools/[id]/refresh", () => {
  it("refuses a visitor, another site and another player", async () => {
    const { owner, other } = await createCast();
    const pool = await saved(owner.osuId);
    expect((await refresh(null, pool._id)).status).toBe(401);
    expect((await refresh(owner.cookie, pool._id, CROSS_SITE)).status).toBe(403);
    expect((await refresh(other.cookie, pool._id)).status).toBe(403);
    expect((await refresh(owner.cookie, "nope")).status).toBe(404);
    expect(osu.calls).toBe(0);
  });

  it("keeps what was checked when the budget runs out, then skips recent maps", async () => {
    const { owner } = await createCast();
    const pool = await saved(owner.osuId);
    osu.budget = 2;
    const first = await refresh(owner.cookie, pool._id);
    expect(await first.json()).toEqual({ checked: 2, fresh: 0, partial: true });
    const practice = await getPractice(pool._id);
    expect(practice.get(101)).toMatchObject({ attempts: 1, best: { score: 101_000 } });
    osu.budget = Number.POSITIVE_INFINITY;
    const second = await refresh(owner.cookie, pool._id);
    expect(await second.json()).toEqual({ checked: 1, fresh: 2, partial: false });
    expect(osu.calls).toBe(3);
  });
});

describe("account delete", () => {
  it("removes the player's pools and practice, not others'", async () => {
    const { owner, other } = await createCast();
    const mine = await saved(owner.osuId);
    await saved(other.osuId);
    await refresh(owner.cookie, mine._id);
    await deleteOwned(owner.osuId);
    expect(await listPools(owner.osuId)).toEqual([]);
    expect((await getPractice(mine._id)).size).toBe(0);
    expect(await listPools(other.osuId)).toHaveLength(1);
  });
});
