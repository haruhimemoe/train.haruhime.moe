/**
 * @file tests/unit/utils/catalog-default.test.ts
 * @desc /maps' opening star range: around usual stars on 0.5 steps, else the default.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Dec 21, 2026
 * @modified Mon Dec 21, 2026
 */

import { describe, expect, it } from "vitest";
import { DEFAULT_CATALOG_STARS } from "@/constants/catalog";
import { defaultStars } from "@/utils/catalog-default";

describe("defaultStars", () => {
  it("falls back without usual stars", () => {
    expect(defaultStars(null)).toEqual(DEFAULT_CATALOG_STARS);
    expect(defaultStars(0)).toEqual(DEFAULT_CATALOG_STARS);
    expect(defaultStars(Number.NaN)).toEqual(DEFAULT_CATALOG_STARS);
  });

  it("widens usual stars out to 0.5 steps and clamps", () => {
    expect(defaultStars(5.3)).toEqual([4.5, 6.5]);
    expect(defaultStars(0.4)).toEqual([0, 1.5]);
    expect(defaultStars(14.8)).toEqual([14, 15]);
  });
});
