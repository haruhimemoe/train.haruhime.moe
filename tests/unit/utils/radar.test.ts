/**
 * @file tests/unit/utils/radar.test.ts
 * @desc Radar geometry: axis placement and clamping, and series outlines split at gaps.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { labelAnchor, radarPoint, radarSegments } from "@/utils/radar";

const frame = { cx: 100, cy: 100, radius: 80 };

describe("radarPoint", () => {
  it("puts axis 0 straight up and goes clockwise", () => {
    expect(radarPoint(0, 4, 100, frame)).toEqual({ x: 100, y: 20 });
    expect(radarPoint(1, 4, 50, frame)).toEqual({ x: 140, y: 100 });
  });

  it("clamps values outside 0 to 100 and treats NaN as 0", () => {
    expect(radarPoint(0, 6, 250, frame)).toEqual(radarPoint(0, 6, 100, frame));
    expect(radarPoint(2, 6, -5, frame)).toEqual({ x: 100, y: 100 });
    expect(radarPoint(2, 6, Number.NaN, frame)).toEqual({ x: 100, y: 100 });
  });
});

describe("radarSegments", () => {
  it("closes the outline when every axis has a value", () => {
    const segments = radarSegments([100, 100, 100, 100], frame);
    expect(segments).toEqual([{ closed: true, points: "100,20 180,100 100,180 20,100" }]);
  });

  it("splits at gaps and joins a run across the last axis", () => {
    const segments = radarSegments([100, 100, null, 100], frame);
    expect(segments).toEqual([{ closed: false, points: "20,100 100,20 180,100" }]);
  });

  it("drops lone points and handles all gaps", () => {
    expect(radarSegments([100, null, 100, null], frame)).toEqual([]);
    expect(radarSegments([null, null], frame)).toEqual([]);
    expect(radarSegments([], frame)).toEqual([]);
  });
});

describe("labelAnchor", () => {
  it("anchors labels away from the centre", () => {
    expect(labelAnchor({ x: 100.4, y: 0 }, 100)).toBe("middle");
    expect(labelAnchor({ x: 150, y: 0 }, 100)).toBe("start");
    expect(labelAnchor({ x: 50, y: 0 }, 100)).toBe("end");
  });
});
