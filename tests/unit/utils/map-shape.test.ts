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

/** A .osu file from circles given as [x, y, time]. */
const osu = (circles: readonly [number, number, number][]): string =>
  `osu file format v14\n[Difficulty]\nCircleSize:4\n[HitObjects]\n${circles
    .map(([x, y, t]) => `${x},${y},${t},1,0,0:0:0:0:`)
    .join("\n")}\n`;

// 180 BPM: a beat is 333.3ms, a 1/4 note 83.3ms.
const run = (from: number, count: number, step: number, dx: number): [number, number, number][] =>
  Array.from({ length: count }, (_, i) => [100 + i * dx, 100, from + i * step]);

describe("mapShape alt and tech reads", () => {
  it("reads wide streams as spaced and tight ones as not", () => {
    expect(mapShape(osu(run(0, 16, 83, 60)), 180)?.spacedStreamShare).toBe(1);
    expect(mapShape(osu(run(0, 16, 83, 5)), 180)?.spacedStreamShare).toBe(0);
  });

  it("reads streams broken by short gaps as cut", () => {
    const cut = [...run(0, 8, 83, 5), ...run(900, 8, 83, 5)];
    expect(mapShape(osu(cut), 180)?.cutStreamShare).toBe(1);
    const apart = [...run(0, 8, 83, 5), ...run(3000, 8, 83, 5)];
    expect(mapShape(osu(apart), 180)?.cutStreamShare).toBe(0);
  });

  it("reads odd bursts but not even ones", () => {
    const odd = [...run(0, 5, 83, 5), ...run(2000, 3, 83, 5)];
    expect(mapShape(osu(odd), 180)?.oddBurstShare).toBe(1);
    expect(mapShape(osu(run(0, 4, 83, 5)), 180)?.oddBurstShare).toBe(0);
  });

  it("reads 1/3 notes in a 1/4 map as mixed snaps", () => {
    const even = run(0, 16, 83, 5);
    expect(mapShape(osu(even), 180)?.snapMix).toBe(0);
    const mixed = [...even, ...run(2000, 7, 111, 5)];
    expect(mapShape(osu(mixed), 180)?.snapMix).toBeGreaterThan(0.2);
  });
});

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
    expect(shape?.tags?.streams).toBeGreaterThan(shape?.tags?.jumps ?? 1);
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
