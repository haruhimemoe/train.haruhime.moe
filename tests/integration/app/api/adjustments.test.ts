/**
 * @file tests/integration/app/api/adjustments.test.ts
 * @desc PUT /api/adjustments: saves the signed-in user's notes; refuses a visitor, another site, a bad body and a range that ends before it starts; 20 saves a minute per osu! account.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { PUT } from "@/app/api/adjustments/route";
import { RATE_LIMITS } from "@/constants/api";
import { limiter } from "@/lib/rate-limit";
import { getAdjustments } from "@/services/adjustments";
import { setupTestDb } from "../../../helpers/db";
import { apiRequest, CROSS_SITE, createCast } from "../../../helpers/requests";

setupTestDb();

const save = (cookie: string | null, body: unknown, headers = {}) =>
  PUT(apiRequest("PUT", "/api/adjustments", cookie, body, headers));

const NOTES = {
  excludeRanges: [
    { from: "2026-12-17T00:00:00.000Z", to: "2026-12-17T23:59:59.999Z", reason: "off day" },
  ],
  ignoreChokes: ["DT"],
  claims: { aim: "strong", tapping: "weak" },
};

describe("PUT /api/adjustments", () => {
  it("saves the notes, replacing any before", async () => {
    const { owner } = await createCast();
    expect((await save(owner.cookie, NOTES)).status).toBe(204);
    expect(await getAdjustments(owner.osuId)).toEqual(NOTES);
    expect((await save(owner.cookie, { ignoreChokes: [] })).status).toBe(204);
    expect(await getAdjustments(owner.osuId)).toEqual({ ignoreChokes: [] });
  });

  it("refuses a visitor, another site and bad bodies", async () => {
    const { owner } = await createCast();
    expect((await save(null, NOTES)).status).toBe(401);
    expect((await save(owner.cookie, NOTES, CROSS_SITE)).status).toBe(403);
    expect((await save(owner.cookie, { ...NOTES, extra: 1 })).status).toBe(400);
    expect((await save(owner.cookie, { ignoreChokes: ["XX"] })).status).toBe(400);
    const backwards = {
      excludeRanges: [{ from: "2026-12-18T00:00:00Z", to: "2026-12-17T00:00:00Z" }],
    };
    expect((await save(owner.cookie, backwards)).status).toBe(400);
    expect(await getAdjustments(owner.osuId)).toEqual({});
  });

  it("allows 20 saves a minute per osu! account", async () => {
    const { owner } = await createCast();
    for (let i = 0; i < 20; i++) {
      await limiter.hit(RATE_LIMITS.adjustmentWrites, `osu:${owner.osuId}`);
    }
    expect((await save(owner.cookie, NOTES)).status).toBe(429);
  });
});
