/**
 * @file tests/unit/schemas/periods.test.ts
 * @desc Period and session bodies: strict, real days, end after start and within a year,
 *       1 to 6 known goals, session limits.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import {
  periodBodySchema,
  periodPatchSchema,
  sessionBodySchema,
  sessionPatchSchema,
} from "@/schemas/periods";

const PERIOD = { name: "EGC", start: "2026-12-01", end: "2027-01-31", goals: ["aim", "aim.jumps"] };
const SESSION = { date: "2026-12-19", minutes: 45, focus: "speed.streams", maps: [1], notes: "" };
const ok = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success;

describe("periodBodySchema", () => {
  it("takes a period with or without a pool and tournament", () => {
    expect(ok(periodBodySchema, PERIOD)).toBe(true);
    expect(ok(periodBodySchema, { ...PERIOD, poolId: "abc_1", tournament: "EGC 2027" })).toBe(true);
    expect(ok(periodBodySchema, { ...PERIOD, poolId: null, tournament: null })).toBe(true);
  });

  it("refuses bad dates, too long, unknown or repeated goals and extra keys", () => {
    expect(ok(periodBodySchema, { ...PERIOD, end: "2026-11-30" })).toBe(false);
    expect(ok(periodBodySchema, { ...PERIOD, end: "2027-12-03" })).toBe(false);
    expect(ok(periodBodySchema, { ...PERIOD, start: "2026-02-30" })).toBe(false);
    expect(ok(periodBodySchema, { ...PERIOD, goals: [] })).toBe(false);
    expect(ok(periodBodySchema, { ...PERIOD, goals: ["aim", "aim"] })).toBe(false);
    expect(ok(periodBodySchema, { ...PERIOD, goals: ["aim.nope"] })).toBe(false);
    expect(
      ok(periodBodySchema, {
        ...PERIOD,
        goals: ["aim", "speed", "stamina", "accuracy", "reading", "precision", "aim.flow"],
      }),
    ).toBe(false);
    expect(ok(periodBodySchema, { ...PERIOD, x: 1 })).toBe(false);
    expect(ok(periodPatchSchema, {})).toBe(false);
    expect(ok(periodPatchSchema, { name: "New" })).toBe(true);
  });
});

describe("sessionBodySchema", () => {
  it("takes a session and refuses out of range values", () => {
    expect(ok(sessionBodySchema, SESSION)).toBe(true);
    expect(ok(sessionBodySchema, { ...SESSION, focus: "other", feel: 5 })).toBe(true);
    expect(ok(sessionBodySchema, { ...SESSION, minutes: 0 })).toBe(false);
    expect(ok(sessionBodySchema, { ...SESSION, minutes: 601 })).toBe(false);
    expect(ok(sessionBodySchema, { ...SESSION, feel: 6 })).toBe(false);
    expect(
      ok(sessionBodySchema, { ...SESSION, maps: Array.from({ length: 41 }, (_, i) => i + 1) }),
    ).toBe(false);
    expect(ok(sessionBodySchema, { ...SESSION, notes: "x".repeat(1001) })).toBe(false);
    expect(ok(sessionBodySchema, { ...SESSION, focus: "dance" })).toBe(false);
    expect(ok(sessionPatchSchema, {})).toBe(false);
    expect(ok(sessionPatchSchema, { minutes: 10 })).toBe(true);
  });
});
