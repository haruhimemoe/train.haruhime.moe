/**
 * @file tests/unit/utils/practice.test.ts
 * @desc Practice since import: only scores from the import on count; best is the highest score, then accuracy.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { practiceSince } from "@/utils/practice";

const score = (totalScore: number, accuracy: number, endedAt: string, mods = ["HD"]) => ({
  totalScore,
  accuracy,
  endedAt,
  mods: mods.map((acronym) => ({ acronym })),
});

describe("practiceSince", () => {
  it("counts only scores from the import on and keeps the best", () => {
    const since = new Date("2026-12-10T00:00:00Z");
    const read = practiceSince(
      [
        score(900_000, 0.99, "2026-12-01T00:00:00Z"),
        score(700_000, 0.95, "2026-12-11T00:00:00Z"),
        score(800_000, 0.96, "2026-12-12T00:00:00Z", ["HD", "DT"]),
        score(800_000, 0.97, "2026-12-13T00:00:00Z"),
        score(1, 1, "not a date"),
      ],
      since,
    );
    expect(read).toEqual({
      attempts: 3,
      best: { score: 800_000, accuracy: 0.97, mods: ["HD"], playedAt: "2026-12-13T00:00:00Z" },
    });
  });

  it("has no best without counted scores", () => {
    expect(practiceSince([], new Date())).toEqual({ best: null, attempts: 0 });
  });
});
