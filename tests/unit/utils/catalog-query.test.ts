/**
 * @file tests/unit/utils/catalog-query.test.ts
 * @desc /maps params: unreadable values drop out, stars snap to 0.5 steps, the query combines
 *       every filter, and links keep the filter without defaults.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { catalogHref, catalogQuery, parseCatalogFilter, parseStars } from "@/utils/catalog-query";

describe("parseCatalogFilter", () => {
  it("reads every filter and drops what it can't read", () => {
    expect(
      parseCatalogFilter({
        skill: "aim",
        status: "loved",
        stars: "5-6",
        length: "long",
        mods: "dt",
        sub: "tapping.streams",
        page: "3",
      }),
    ).toEqual({
      skill: "aim",
      status: "loved",
      stars: [5, 6],
      length: "long",
      mods: "DT",
      sub: "tapping.streams",
      page: 3,
    });
    expect(
      parseCatalogFilter({
        skill: "flow",
        status: "qualified",
        stars: "x",
        length: "huge",
        mods: "EZ",
        sub: "aim.wiggle",
        page: "-2",
      }),
    ).toEqual({
      skill: null,
      status: null,
      stars: null,
      length: null,
      mods: "NM",
      sub: null,
      page: 1,
    });
    expect(parseCatalogFilter({ skill: ["tapping", "aim"] }).skill).toBe("tapping");
    // Links from before analysis 0.3 map to the new ids.
    expect(parseCatalogFilter({ skill: "speed", sub: "accuracy.od" })).toMatchObject({
      skill: "tapping",
      sub: "precision.highOd",
    });
  });

  it("snaps stars to half steps, low first, within range", () => {
    expect(parseStars("6.3-5.1")).toEqual([5, 6.5]);
    expect(parseStars("0-99")).toEqual([0, 15]);
    expect(parseStars("5")).toBeNull();
  });
});

describe("sub-skill filter", () => {
  it("keeps maps where the sub-skill is at least 0.3 of its skill, and stays in links", () => {
    const filter = parseCatalogFilter({ sub: "aim.jumps" });
    expect(catalogQuery(filter)).toEqual({
      bucket: "NM",
      "subShares.aim.jumps": { $gte: 0.3 },
    });
    expect(catalogHref(filter, 2)).toBe("/maps?sub=aim.jumps&page=2");
  });
});

describe("catalogQuery", () => {
  it("combines the filters", () => {
    expect(catalogQuery(parseCatalogFilter({}))).toEqual({ bucket: "NM" });
    expect(
      catalogQuery(
        parseCatalogFilter({
          skill: "tech",
          status: "graveyard",
          stars: "4-5",
          length: "mid",
          mods: "HR",
        }),
      ),
    ).toEqual({
      bucket: "HR",
      "class.primary": { $in: ["tech"] },
      status: "graveyard",
      stars: { $gte: 4, $lt: 5.005 },
      lengthSec: { $gte: 90, $lt: 180 },
    });
    expect(catalogQuery(parseCatalogFilter({ length: "marathon" })).lengthSec).toEqual({
      $gte: 300,
    });
  });
});

describe("catalogHref", () => {
  it("keeps the filter and leaves defaults out", () => {
    expect(catalogHref(parseCatalogFilter({}), 1)).toBe("/maps");
    expect(
      catalogHref(
        parseCatalogFilter({
          skill: "aim",
          stars: "5-6",
          mods: "DT",
          status: "ranked",
          length: "short",
        }),
        2,
      ),
    ).toBe("/maps?skill=aim&status=ranked&stars=5-6&length=short&mods=DT&page=2");
  });
});
