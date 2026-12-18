/**
 * @file tests/unit/schemas/teams.test.ts
 * @desc Team bodies: 2 to 8 distinct usernames (any case), names checked, nothing extra; a
 *       change needs at least one field.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { teamBodySchema, teamPatchSchema } from "@/schemas/teams";

const OK = { name: "Evergreen", kind: "ours", members: ["mrekk", "Accolibed"] };

describe("teamBodySchema", () => {
  it("takes a good team", () => {
    expect(teamBodySchema.safeParse(OK).success).toBe(true);
  });

  it("refuses too few, too many, repeated or bad names and extra fields", () => {
    const bad = [
      { ...OK, members: ["mrekk"] },
      { ...OK, members: Array.from({ length: 9 }, (_, i) => `player${i}`) },
      { ...OK, members: ["mrekk", "MREKK"] },
      { ...OK, members: ["mrekk", "no/slash"] },
      { ...OK, kind: "theirs" },
      { ...OK, name: "  " },
      { ...OK, extra: 1 },
    ];
    for (const body of bad) expect(teamBodySchema.safeParse(body).success).toBe(false);
  });
});

describe("teamPatchSchema", () => {
  it("needs at least one field", () => {
    expect(teamPatchSchema.safeParse({}).success).toBe(false);
    expect(teamPatchSchema.safeParse({ name: "New" }).success).toBe(true);
  });
});
