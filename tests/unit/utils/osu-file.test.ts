/**
 * @file tests/unit/utils/osu-file.test.ts
 * @desc Play length from a .osu file: circles, sliders, spinner ends, clock rate, and files without hit objects.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { describe, expect, it } from "vitest";
import { playSeconds } from "@/utils/osu-file";

const FILE = [
  "osu file format v14",
  "[General]",
  "AudioFilename: audio.mp3",
  "[HitObjects]",
  "256,192,1000,1,0,0:0:0:0:",
  "100,100,5000,2,0,B|200:200,1,100",
  "256,192,9000,12,0,61000,0:0:0:0:",
  "",
].join("\r\n");

describe("playSeconds", () => {
  it("runs from the first object to the last end", () => {
    expect(playSeconds(FILE)).toBe(60);
  });

  it("divides by the clock rate", () => {
    expect(playSeconds(FILE, 1.5)).toBe(40);
  });

  it("is 0 without hit objects or with a bad clock rate", () => {
    expect(playSeconds("osu file format v14\n[General]\n")).toBe(0);
    expect(playSeconds("[HitObjects]\nnot,a,line\n")).toBe(0);
    expect(playSeconds(FILE, 0)).toBe(0);
  });

  it("stops at the next section and reads hold ends", () => {
    const mania = "[HitObjects]\n64,192,1000,128,0,4000:0:0:0:0:\n[Other]\n64,192,99999,1,0,0\n";
    expect(playSeconds(mania)).toBe(3);
  });
});
