/**
 * @file tests/integration/services/catalog-read.test.ts
 * @desc readCatalog: filters combine, rows come easiest first in pages of 50 with the total,
 *       and no match is an empty page. readSkillMaps keeps to the skill, bucket and stars.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { readCatalog, readSkillMaps } from "@/services/catalog-read";
import { parseCatalogFilter } from "@/utils/catalog-query";
import { catalogRows } from "@/utils/catalog-rows";
import { demandOf } from "../../helpers/catalog";
import { setupTestDb } from "../../helpers/db";

setupTestDb();

const seed = async (count: number, status: string, over: Parameters<typeof demandOf>[0] = {}) => {
  const now = new Date();
  const docs = Array.from({ length: count }, (_, i) =>
    catalogRows(
      {
        beatmapId: (status === "loved" ? 10_000 : 0) + i + 1,
        setId: i + 1,
        status,
        artist: "a",
        title: "t",
        version: "v",
        mapper: "m",
        sourceUpdated: null,
      },
      { NM: demandOf({ stars: 3 + i * 0.05, ...over }), HR: null, DT: null },
      now,
    ),
  ).flat();
  await getDb()
    .collection("map_catalog")
    .insertMany(docs as never[]);
};

describe("readCatalog", () => {
  it("combines filters and pages through the matches", async () => {
    await seed(60, "ranked");
    await seed(5, "loved", { lengthSec: 400 });
    const all = await readCatalog(parseCatalogFilter({}));
    expect(all.total).toBe(65);
    expect(all.rows).toHaveLength(50);
    expect(all.rows.map((r) => r.stars)).toEqual(
      [...all.rows.map((r) => r.stars)].sort((a, b) => a - b),
    );
    expect(all.rows.every((r) => r.bucket === "NM")).toBe(true);
    const second = await readCatalog(parseCatalogFilter({ page: "2" }));
    expect(second.rows).toHaveLength(15);
    const loved = await readCatalog(
      parseCatalogFilter({ status: "loved", length: "marathon", mods: "hd" }),
    );
    expect(loved.total).toBe(5);
    expect(loved.rows.every((r) => r.bucket === "HD" && r.status === "loved")).toBe(true);
    const stars = await readCatalog(parseCatalogFilter({ stars: "3-3.5", status: "ranked" }));
    expect(stars.rows.every((r) => r.stars >= 3 && r.stars <= 3.5)).toBe(true);
    expect(stars.total).toBe(11);
    expect(await readCatalog(parseCatalogFilter({ status: "pending" }))).toEqual({
      rows: [],
      total: 0,
    });
  });

  it("reads maps for one skill near a star range", async () => {
    await seed(20, "ranked");
    const primary = (await readCatalog(parseCatalogFilter({}))).rows[0]?.class.primary ?? "aim";
    const rows = await readSkillMaps(primary, { bucket: "NM", min: 3.2, max: 3.6 });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.class.primary === primary && r.stars >= 3.2 && r.stars <= 3.6)).toBe(
      true,
    );
  });
});
