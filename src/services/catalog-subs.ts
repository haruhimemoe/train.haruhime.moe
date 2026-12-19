/**
 * @file src/services/catalog-subs.ts
 * @desc Whether any map_catalog row has sub-skill shares yet, so /maps only offers the
 *       sub-skill filter once it can match something. False while builds skip the database.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { MAP_CATALOG_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { skipsDatabase } from "@/env";
import { connectedDb } from "@/lib/db";
import type { CatalogRow } from "@/utils/catalog-rows";

/**
 * @function catalogHasSubShares
 * @returns {Promise<boolean>} true when at least one row has sub-skill shares
 */
export const catalogHasSubShares = async (): Promise<boolean> => {
  if (skipsDatabase()) return false;
  const rows = (await connectedDb()).collection<CatalogRow>(MAP_CATALOG_COLLECTION);
  const one = await rows.findOne(
    { subShares: { $exists: true } },
    { projection: { _id: 1 }, maxTimeMS: QUERY_TIME_MS },
  );
  return one !== null;
};
