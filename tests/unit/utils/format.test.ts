/**
 * @file tests/unit/utils/format.test.ts
 * @desc Number formatting for the profile tables.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import { confidenceLabel, dateOnly, fixed, percent } from "@/utils/format";

describe("format", () => {
  it("fixed", () => {
    expect(fixed(1.23456)).toBe("1.23");
    expect(fixed(0)).toBe("-");
    expect(fixed(Number.NaN)).toBe("-");
    expect(fixed(2, 0)).toBe("2");
  });

  it("percent", () => {
    expect(percent(0.98375, 1)).toBe("98.4%");
    expect(percent(0.5)).toBe("50%");
    expect(percent(Number.POSITIVE_INFINITY)).toBe("-");
  });

  it("confidenceLabel", () => {
    expect(confidenceLabel(0.1)).toBe("low");
    expect(confidenceLabel(Number.NaN)).toBe("low");
    expect(confidenceLabel(0.5)).toBe("medium");
    expect(confidenceLabel(1)).toBe("high");
  });

  it("dateOnly", () => {
    expect(dateOnly("2026-12-17T05:00:00Z")).toBe("2026-12-17");
    expect(dateOnly("soon")).toBe("");
  });
});
