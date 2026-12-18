/**
 * @file tests/unit/utils/catalog-rows.test.ts
 * @desc catalogRows: NM and HD from the NM rating (HD classified with its reading boost), HR
 *       and DT only when rated.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { classifyMap } from "@haruhimemoe/analysis";
import { describe, expect, it } from "vitest";
import { catalogRows } from "@/utils/catalog-rows";
import { demandOf } from "../../helpers/catalog";

const meta = {
  beatmapId: 7,
  setId: 3,
  status: "loved",
  artist: "a",
  title: "t",
  version: "v",
  mapper: "m",
  sourceUpdated: null,
};

describe("catalogRows", () => {
  it("stores NM and HD from one rating, HR and DT when there are ratings", () => {
    const nm = demandOf();
    const now = new Date("2026-12-18T00:00:00Z");
    const rows = catalogRows(meta, { NM: nm, HR: null, DT: demandOf({ stars: 7 }) }, now);
    expect(rows.map((r) => r._id)).toEqual(["7:NM", "7:HD", "7:DT"]);
    const [plain, hidden, dt] = rows;
    expect(hidden?.map).toEqual(nm);
    expect(hidden?.class).toEqual(classifyMap(nm, ["HD"]));
    expect(plain?.class).toEqual(classifyMap(nm, []));
    expect(dt).toMatchObject({ bucket: "DT", mods: ["DT"], stars: 7, status: "loved" });
  });
});
