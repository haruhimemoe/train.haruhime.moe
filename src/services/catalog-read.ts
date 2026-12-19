/**
 * @file src/services/catalog-read.ts
 * @desc Reads from map_catalog: one /maps page for a filter, and the candidates for /me's weak
 *       skill block. Empty while SKIP_ENV_VALIDATION builds without a database.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { MapCategory } from "@haruhimemoe/analysis";
import { CATALOG_PAGE_SIZE, WEAK_SKILL_CANDIDATES } from "@/constants/catalog";
import { MAP_CATALOG_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { skipsDatabase } from "@/env";
import { connectedDb } from "@/lib/db";
import { type CatalogFilter, catalogQuery } from "@/utils/catalog-query";
import type { CatalogRow } from "@/utils/catalog-rows";
import { categoryAliases } from "@/utils/skill-ids";
import type { StarWindow } from "@/utils/weak-skill";

/** One /maps page and how many rows match in all. */
export type CatalogPage = { rows: CatalogRow[]; total: number };

const collection = async () => (await connectedDb()).collection<CatalogRow>(MAP_CATALOG_COLLECTION);

/**
 * @function readCatalog
 * @param filter {CatalogFilter} the filter and page
 * @returns {Promise<CatalogPage>} up to CATALOG_PAGE_SIZE rows, easiest first, and the total
 */
export const readCatalog = async (filter: CatalogFilter): Promise<CatalogPage> => {
  if (skipsDatabase()) return { rows: [], total: 0 };
  const rows = await collection();
  const query = catalogQuery(filter);
  const [page, total] = await Promise.all([
    rows
      .find(query, { maxTimeMS: QUERY_TIME_MS })
      .sort({ stars: 1, _id: 1 })
      .skip((filter.page - 1) * CATALOG_PAGE_SIZE)
      .limit(CATALOG_PAGE_SIZE)
      .toArray(),
    rows.countDocuments(query, { maxTimeMS: QUERY_TIME_MS }),
  ]);
  return { rows: page, total };
};

/**
 * @function readSkillMaps
 * @param skill {MapCategory} the skill the maps should lead with
 * @param window {StarWindow} the mods bucket and star range
 * @returns {Promise<CatalogRow[]>} up to WEAK_SKILL_CANDIDATES rows, easiest first
 */
export const readSkillMaps = async (
  skill: MapCategory,
  window: StarWindow,
): Promise<CatalogRow[]> => {
  if (skipsDatabase()) return [];
  return (await collection())
    .find(
      {
        "class.primary": { $in: categoryAliases(skill) },
        bucket: window.bucket,
        stars: { $gte: window.min, $lte: window.max },
      },
      { maxTimeMS: QUERY_TIME_MS },
    )
    .sort({ stars: 1, _id: 1 })
    .limit(WEAK_SKILL_CANDIDATES)
    .toArray();
};
