/**
 * @file tests/unit/services/read-status.test.ts
 * @desc statusOf: while sources still find maps the total is flagged as growing, so "199 of
 *       199" never shows as the end of a read.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { type ReadJob, statusOf } from "@/services/read-status";

const job = (over: Partial<ReadJob>): ReadJob =>
  ({
    _id: 1,
    state: "running",
    phase: "map_scores",
    sourceAt: 0,
    cursor: null,
    scoresFound: 300,
    mapsTotal: 199,
    mapsRated: 199,
    callsLeft: 80,
    checked: {},
    startedAt: new Date(0),
    updatedAt: new Date(60_000),
    nextAt: new Date(0),
    ...over,
  }) as ReadJob;

describe("statusOf", () => {
  it("flags a growing total while sources still run, with time left for their calls", () => {
    const status = statusOf(job({}));
    expect(status).toMatchObject({ mapsRated: 199, mapsTotal: 199, finding: true });
    expect(status.etaSeconds).toBeGreaterThan(0);
  });

  it("is a fixed total once only rating is left", () => {
    expect(statusOf(job({ phase: "rating", callsLeft: 0, mapsRated: 150 }))).toMatchObject({
      finding: false,
      mapsTotal: 199,
    });
  });
});
