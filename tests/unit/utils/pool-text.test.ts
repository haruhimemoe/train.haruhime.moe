/**
 * @file tests/unit/utils/pool-text.test.ts
 * @desc Pool import: pasted slots and links, bad lines by line number, the 40-map cap, pools.haruhime.moe links and slots, and each slot's mods.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import {
  fromPoolsSlots,
  PoolMapsSchema,
  parsePoolText,
  poolsIdOf,
  slotGroupOf,
  slotModOptions,
} from "@/utils/pool-text";

describe("parsePoolText", () => {
  it("reads ids and links in every slot group, skipping blanks and comments", () => {
    const text = [
      "# round of 16",
      "NM1 1234567",
      "hd2: https://osu.ppy.sh/b/222",
      "",
      "HR1 https://osu.ppy.sh/beatmapsets/9#osu/333",
      "DT3 https://osu.ppy.sh/beatmaps/444 some name",
      "FM1 555",
      "TB 666",
    ].join("\n");
    expect(parsePoolText(text)).toEqual({
      maps: [
        { slot: "NM1", beatmapId: 1234567 },
        { slot: "HD2", beatmapId: 222 },
        { slot: "HR1", beatmapId: 333 },
        { slot: "DT3", beatmapId: 444 },
        { slot: "FM1", beatmapId: 555 },
        { slot: "TB", beatmapId: 666 },
      ],
      errors: [],
    });
  });

  it("reports bad lines by line number and keeps the good ones", () => {
    const read = parsePoolText("NM1 1\nEZ1 2\nNM 3\nHD1 nope\njunk\nNM1 4\nDT0 5");
    expect(read.maps).toEqual([{ slot: "NM1", beatmapId: 1 }]);
    expect(read.errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(read.errors[4]?.reason).toContain("twice");
  });

  it("stops at 40 maps", () => {
    const text = Array.from({ length: 42 }, (_, i) => `NM${i + 1} ${i + 1}`).join("\n");
    const read = parsePoolText(text);
    expect(read.maps).toHaveLength(40);
    expect(read.errors.map((e) => e.line)).toEqual([41, 42]);
    expect(PoolMapsSchema.safeParse(read.maps).success).toBe(true);
  });
});

describe("slots", () => {
  it("gives each group its mods, FM both NM and HD", () => {
    expect(slotModOptions("NM2")).toEqual([[]]);
    expect(slotModOptions("HD1")).toEqual([["HD"]]);
    expect(slotModOptions("DT4")).toEqual([["DT"]]);
    expect(slotModOptions("FM1")).toEqual([[], ["HD"]]);
    expect(slotModOptions("TB")).toEqual([[]]);
    expect(slotGroupOf("XX1")).toBe("NM");
  });

  it("refuses a slot twice in a saved pool", () => {
    const twice = [
      { slot: "NM1", beatmapId: 1 },
      { slot: "NM1", beatmapId: 2 },
    ];
    expect(PoolMapsSchema.safeParse(twice).success).toBe(false);
  });
});

describe("pools.haruhime.moe", () => {
  it("reads a pool id from a link or a bare id", () => {
    expect(poolsIdOf("https://pools.haruhime.moe/pools/b-abc123")).toBe("b-abc123");
    expect(poolsIdOf(" b-abc123 ")).toBe("b-abc123");
    expect(poolsIdOf("1234567")).toBeNull();
    expect(poolsIdOf("https://evil.example/pools/b-abc123")).toBeNull();
    expect(poolsIdOf("not a link")).toBeNull();
    expect(poolsIdOf("https://pools.haruhime.moe/")).toBeNull();
  });

  it("turns its slots into ours and reports groups we don't train", () => {
    const read = fromPoolsSlots([
      { mod: "NM", index: 1, beatmapId: 10 },
      { mod: null, index: 2, beatmapId: 11 },
      { mod: "TB", index: 1, beatmapId: 12 },
      { mod: "EZ", index: 1, beatmapId: 13 },
    ]);
    expect(read.maps).toEqual([
      { slot: "NM1", beatmapId: 10 },
      { slot: "NM2", beatmapId: 11 },
      { slot: "TB", beatmapId: 12 },
    ]);
    expect(read.errors).toEqual([{ line: 0, reason: "EZ isn't a slot group." }]);
  });
});
