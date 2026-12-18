/**
 * @file tests/unit/schemas/catalog.test.ts
 * @desc The catalog route's body: defaults, the call cap, unknown statuses and keys refused.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { catalogBodySchema } from "@/schemas/catalog";

describe("catalogBodySchema", () => {
  it("defaults to 20 calls and caps at 40", () => {
    expect(catalogBodySchema.parse({})).toEqual({ maxCalls: 20 });
    expect(catalogBodySchema.parse({ status: "graveyard", maxCalls: 40 })).toEqual({
      status: "graveyard",
      maxCalls: 40,
    });
    expect(catalogBodySchema.safeParse({ maxCalls: 41 }).success).toBe(false);
    expect(catalogBodySchema.safeParse({ status: "qualified" }).success).toBe(false);
    expect(catalogBodySchema.safeParse({ extra: 1 }).success).toBe(false);
  });
});
