/**
 * @file tests/unit/utils/period-maps.test.ts
 * @desc Beatmap ids out of pasted ids and osu! links, refusing junk and too many.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { parseMapIds } from "@/utils/period-maps";

describe("parseMapIds", () => {
  it("reads ids and links in order, once each", () => {
    const text = [
      "123",
      "https://osu.ppy.sh/beatmapsets/1#osu/456, https://osu.ppy.sh/b/789",
      "https://osu.ppy.sh/beatmaps/123",
    ].join("\n");
    expect(parseMapIds(text)).toEqual([123, 456, 789]);
    expect(parseMapIds("  ")).toEqual([]);
  });

  it("refuses junk, zero and more than 40 maps", () => {
    expect(parseMapIds("hello")).toBeNull();
    expect(parseMapIds("0")).toBeNull();
    expect(parseMapIds("https://osu.ppy.sh/beatmapsets/1")).toBeNull();
    expect(parseMapIds(Array.from({ length: 41 }, (_, i) => i + 1).join(" "))).toBeNull();
  });
});
