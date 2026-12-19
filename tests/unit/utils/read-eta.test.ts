/**
 * @file tests/unit/utils/read-eta.test.ts
 * @desc readEtaSeconds: null with nothing left, whole one-minute runs otherwise.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { readEtaSeconds } from "@/utils/read-eta";

describe("readEtaSeconds", () => {
  it("is null with nothing left and rounds up to whole runs", () => {
    expect(readEtaSeconds(0, 0)).toBeNull();
    expect(readEtaSeconds(1, 0)).toBe(60);
    expect(readEtaSeconds(20, 40)).toBe(120);
    expect(readEtaSeconds(100, 0)).toBe(300);
  });

  it("uses the pace the job kept once it has done enough work", () => {
    // 20 units of work took 10 minutes: 40 more take 20 minutes, not the model's 2.
    expect(readEtaSeconds(40, 0, { work: 20, ms: 10 * 60_000 })).toBe(1200);
    // Too little work yet: the model stands.
    expect(readEtaSeconds(40, 0, { work: 5, ms: 10 * 60_000 })).toBe(120);
  });
});
