/**
 * @file tests/unit/utils/chart-axes.test.ts
 * @desc Round axis ticks and placing values between pixel edges.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { niceAxis, place } from "@/utils/chart-axes";

describe("niceAxis", () => {
  it("rounds out to steps of 1, 2, 2.5 or 5 times a power of ten", () => {
    expect(niceAxis(0, 37)).toEqual({ lo: 0, hi: 40, ticks: [0, 10, 20, 30, 40] });
    expect(niceAxis(3.1, 4.7)).toEqual({ lo: 3, hi: 5, ticks: [3, 3.5, 4, 4.5, 5] });
    expect(niceAxis(0, 9).ticks).toEqual([0, 2.5, 5, 7.5, 10]);
  });

  it("gives one value a range around it and an empty chart 0 to 1", () => {
    const one = niceAxis(4.2, 4.2);
    expect(one.lo).toBeLessThanOrEqual(4.2);
    expect(one.hi).toBeGreaterThan(4.2);
    expect(niceAxis(0, 0)).toEqual({ lo: 0, hi: 0.25, ticks: [0, 0.25] });
  });

  it("covers its values with ticks free of float noise", () => {
    const axis = niceAxis(0.1, 0.7);
    expect(axis.lo).toBeLessThanOrEqual(0.1);
    expect(axis.hi).toBeGreaterThanOrEqual(0.7);
    for (const t of axis.ticks) expect(String(t).length).toBeLessThan(6);
  });
});

describe("place", () => {
  it("maps lo and hi to the edges, so y can run downward", () => {
    const axis = { lo: 0, hi: 10, ticks: [] };
    expect(place(0, axis, 100, 0)).toBe(100);
    expect(place(10, axis, 100, 0)).toBe(0);
    expect(place(5, axis, 100, 0)).toBe(50);
  });
});
