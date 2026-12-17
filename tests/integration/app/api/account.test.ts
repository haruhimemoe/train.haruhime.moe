/**
 * @file tests/integration/app/api/account.test.ts
 * @desc DELETE /api/account: deletes the signed-in user's notes and keeps the identity user; refuses a visitor, another site and a name that doesn't match; allows 3 deletions an hour per osu! account.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import { DELETE } from "@/app/api/account/route";
import { RATE_LIMITS } from "@/constants/api";
import { getIdentityDb } from "@/lib/db";
import { limiter } from "@/lib/rate-limit";
import { getAdjustments, saveAdjustments } from "@/services/adjustments";
import { setupTestDb } from "../../../helpers/db";
import { apiRequest, CROSS_SITE, createCast } from "../../../helpers/requests";

setupTestDb();

const remove = (cookie: string | null, username: unknown, headers = {}) =>
  DELETE(apiRequest("DELETE", "/api/account", cookie, { username }, headers));

describe("DELETE /api/account", () => {
  it("deletes the user's notes, keeps others' and keeps the identity user", async () => {
    const { owner, other } = await createCast();
    await saveAdjustments(owner.osuId, { ignoreChokes: ["DT"] });
    await saveAdjustments(other.osuId, { claims: { aim: "strong" } });
    expect((await remove(owner.cookie, owner.username)).status).toBe(204);
    expect(await getAdjustments(owner.osuId)).toEqual({});
    expect(await getAdjustments(other.osuId)).toEqual({ claims: { aim: "strong" } });
    expect(await getIdentityDb().collection("user").countDocuments({ osuId: owner.osuId })).toBe(1);
  });

  it("refuses a visitor, another site and a name that doesn't match", async () => {
    const { owner } = await createCast();
    expect((await remove(null, owner.username)).status).toBe(401);
    expect((await remove(owner.cookie, owner.username, CROSS_SITE)).status).toBe(403);
    const mismatch = await remove(owner.cookie, "Owner");
    expect(mismatch.status).toBe(400);
    expect(await mismatch.json()).toMatchObject({ error: { code: "confirm_mismatch" } });
  });

  it("allows 3 deletions an hour per osu! account", async () => {
    const { owner } = await createCast();
    for (let i = 0; i < 3; i++) await limiter.hit(RATE_LIMITS.accountDelete, `osu:${owner.osuId}`);
    expect((await remove(owner.cookie, owner.username)).status).toBe(429);
  });
});
