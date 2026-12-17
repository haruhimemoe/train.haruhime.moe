/**
 * @file tests/unit/utils/adjustments-form.test.ts
 * @desc The notes form's state to and from stored notes.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import { toBody, toFormState } from "@/utils/adjustments-form";

describe("adjustments form", () => {
  it("shows saved ranges as days and copies the rest", () => {
    expect(
      toFormState({
        excludeRanges: [{ from: "2026-12-17T00:00:00.000Z", to: "2026-12-18T23:59:59.999Z" }],
        ignoreChokes: ["DT"],
        claims: { aim: "strong" },
      }),
    ).toEqual({
      ranges: [{ from: "2026-12-17", to: "2026-12-18", reason: "" }],
      ignoreChokes: ["DT"],
      claims: { aim: "strong" },
    });
    expect(toFormState({})).toEqual({ ranges: [], ignoreChokes: [], claims: {} });
  });

  it("turns days into whole UTC days and drops incomplete rows", () => {
    expect(
      toBody({
        ranges: [
          { from: "2026-12-17", to: "2026-12-17", reason: " off day " },
          { from: "2026-12-20", to: "", reason: "" },
          { from: "2026-12-21", to: "2026-12-22", reason: "  " },
        ],
        ignoreChokes: ["HD"],
        claims: {},
      }),
    ).toEqual({
      excludeRanges: [
        { from: "2026-12-17T00:00:00.000Z", to: "2026-12-17T23:59:59.999Z", reason: "off day" },
        { from: "2026-12-21T00:00:00.000Z", to: "2026-12-22T23:59:59.999Z" },
      ],
      ignoreChokes: ["HD"],
      claims: {},
    });
  });
});
