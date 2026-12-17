/**
 * @file src/lib/db-indexes.ts
 * @desc Indexes on train's collections, built with next-kit's ensureIndexes (each on its own,
 *       logged and skipped when it can't build, never thrown): the TTL on rate-limit counters.
 *       map_demands and adjustments are keyed by _id, which needs no index of its own.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { ensureIndexes as buildIndexes, type IndexSpec } from "@haruhimemoe/next-kit/mongo";
import { counterTtlIndex } from "@haruhimemoe/next-kit/server";
import type { Db } from "mongodb";
import { RATE_LIMITS_COLLECTION } from "@/constants/db";

/** Every index connectDb makes sure of. */
export const RAW_INDEXES: readonly IndexSpec[] = [counterTtlIndex(RATE_LIMITS_COLLECTION)];

/**
 * @function ensureIndexes
 * @param db {Db} the train database
 * @returns {Promise<void>} every index built, or skipped and logged (never thrown)
 */
export const ensureIndexes = async (db: Db): Promise<void> => {
  await buildIndexes(db, RAW_INDEXES);
};
