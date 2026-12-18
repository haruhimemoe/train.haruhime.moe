/**
 * @file src/lib/db-indexes.ts
 * @desc Indexes on train's collections, built with next-kit's ensureIndexes (each on its own,
 *       logged and skipped when it can't build, never thrown): the TTL on rate-limit counters.
 *       map_demands and adjustments are keyed by _id, which needs no index of its own.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { ensureIndexes as buildIndexes, type IndexSpec } from "@haruhimemoe/next-kit/mongo";
import { counterTtlIndex } from "@haruhimemoe/next-kit/server";
import type { Db } from "mongodb";
import {
  POOL_PRACTICE_COLLECTION,
  RATE_LIMITS_COLLECTION,
  SAVED_POOLS_COLLECTION,
} from "@/constants/db";

/** Every index connectDb makes sure of. */
export const RAW_INDEXES: readonly IndexSpec[] = [
  counterTtlIndex(RATE_LIMITS_COLLECTION),
  // training: a player's pools newest first; practice by pool and by owner (account delete).
  { collection: SAVED_POOLS_COLLECTION, key: { ownerId: 1, importedAt: -1 } },
  { collection: POOL_PRACTICE_COLLECTION, key: { poolId: 1 } },
  { collection: POOL_PRACTICE_COLLECTION, key: { ownerId: 1 } },
];

/**
 * @function ensureIndexes
 * @param db {Db} the train database
 * @returns {Promise<void>} every index built, or skipped and logged (never thrown)
 */
export const ensureIndexes = async (db: Db): Promise<void> => {
  await buildIndexes(db, RAW_INDEXES);
};
