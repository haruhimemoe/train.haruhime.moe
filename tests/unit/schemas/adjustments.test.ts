/**
 * @file tests/unit/schemas/adjustments.test.ts
 * @desc The notes body schema: strict, real times, ranges in order, at most MAX_RANGES, known buckets and skills.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import { adjustmentsBodySchema, MAX_RANGES } from "@/schemas/adjustments";

const range = { from: "2026-12-17T00:00:00Z", to: "2026-12-17T23:59:59Z" };
const ok = (body: unknown) => adjustmentsBodySchema.safeParse(body).success;

describe("adjustmentsBodySchema", () => {
  it("takes an empty body and a full one", () => {
    expect(ok({})).toBe(true);
    expect(
      ok({
        excludeRanges: [{ ...range, reason: "off" }],
        excludeScores: [1],
        ignoreChokes: ["DT"],
        claims: { aim: "strong" },
      }),
    ).toBe(true);
  });

  it("refuses unknown keys, bad times, backwards ranges and too many", () => {
    expect(ok({ x: 1 })).toBe(false);
    expect(ok({ excludeRanges: [{ ...range, from: "yesterday" }] })).toBe(false);
    expect(ok({ excludeRanges: [{ from: range.to, to: range.from }] })).toBe(false);
    expect(ok({ excludeRanges: Array(MAX_RANGES + 1).fill(range) })).toBe(false);
    expect(ok({ ignoreChokes: ["XX"] })).toBe(false);
    expect(ok({ claims: { luck: "strong" } })).toBe(false);
  });
});
