/**
 * @file src/lib/db-indexes.ts
 * @desc Indexes on train's collections, built with next-kit's ensureIndexes (each on its own,
 *       logged and skipped when it can't build, never thrown): the TTL on rate-limit counters and on cached matches,
 *       and map_catalog's filter indexes.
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
  MAP_CATALOG_COLLECTION,
  MATCH_CACHE_COLLECTION,
  POOL_PRACTICE_COLLECTION,
  RATE_LIMITS_COLLECTION,
  SAVED_POOLS_COLLECTION,
  TEAMS_COLLECTION,
} from "@/constants/db";
import { MATCH_CACHE_TTL_SECONDS } from "@/constants/matches";

/** Every index connectDb makes sure of. */
export const RAW_INDEXES: readonly IndexSpec[] = [
  counterTtlIndex(RATE_LIMITS_COLLECTION),
  // maps: the /maps filters, weak-skill picks and the catalog walk's "already stored" lookup.
  ...(
    [
      { "class.primary": 1, status: 1, stars: 1 },
      { "class.primary": 1, bucket: 1, stars: 1 },
      { bucket: 1, stars: 1 },
      { lengthSec: 1 },
      { beatmapId: 1 },
    ] as const
  ).map((key) => ({ collection: MAP_CATALOG_COLLECTION, key })),
  // scout: cached matches go 30 days after they were read.
  {
    collection: MATCH_CACHE_COLLECTION,
    key: { fetchedAt: 1 },
    expireAfterSeconds: MATCH_CACHE_TTL_SECONDS,
  },
  // training: a player's pools newest first; practice by pool and by owner (account delete).
  { collection: SAVED_POOLS_COLLECTION, key: { ownerId: 1, importedAt: -1 } },
  { collection: POOL_PRACTICE_COLLECTION, key: { poolId: 1 } },
  { collection: POOL_PRACTICE_COLLECTION, key: { ownerId: 1 } },
  // teams: a player's teams, last changed first.
  { collection: TEAMS_COLLECTION, key: { ownerId: 1, updatedAt: -1 } },
];

/**
 * @function ensureIndexes
 * @param db {Db} the train database
 * @returns {Promise<void>} every index built, or skipped and logged (never thrown)
 */
export const ensureIndexes = async (db: Db): Promise<void> => {
  await buildIndexes(db, RAW_INDEXES);
};
