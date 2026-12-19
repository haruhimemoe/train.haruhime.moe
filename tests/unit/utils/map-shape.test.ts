/**
 * @file tests/unit/utils/map-shape.test.ts
 * @desc Map shapes from fixture .osu files: a jump map, a stream map and a slider map.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mapShape } from "@/utils/map-shape";

const fixture = (name: string) =>
  readFileSync(join(__dirname, "../../fixtures/osu", `${name}.osu`), "utf8");

describe("mapShape", () => {
  it("reads a back-and-forth jump map as jumps with sharp angles", () => {
    const shape = mapShape(fixture("jumps"), 180);
    expect(shape?.jumpShare).toBe(1);
    expect(shape?.sharpShare).toBe(1);
    expect(shape?.flowShare).toBe(0);
    expect(shape?.streamShare).toBe(0);
    expect(shape?.sliderShare).toBe(0);
  });

  it("reads 16-note runs as streams", () => {
    const shape = mapShape(fixture("streams"), 180);
    expect(shape?.streamShare).toBe(1);
    expect(shape?.burstShare).toBe(0);
    expect(shape?.deathShare).toBe(0);
    expect(shape?.longestRun).toBe(16);
    expect(shape?.jumpShare).toBe(0);
    expect(shape?.rhythmChange).toBeGreaterThan(0);
  });

  it("reads a slider map as sliders, with no runs", () => {
    const shape = mapShape(fixture("sliders"), 180);
    expect(shape?.sliderShare).toBe(1);
    expect(shape?.longestRun).toBe(0);
    expect(shape?.rhythmChange).toBe(0);
  });

  it("is null without hit objects or BPM", () => {
    expect(mapShape("osu file format v14\n[HitObjects]\n", 180)).toBeNull();
    expect(mapShape(fixture("jumps"), 0)).toBeNull();
  });
});
