/**
 * @file src/lib/db-indexes.ts
 * @desc Indexes on train's collections, built with next-kit's ensureIndexes (each on its own,
 *       logged and skipped when it can't build, never thrown): the TTL on rate-limit counters and on cached matches,
 *       map_catalog's filter indexes, and the dial-in collections (read jobs, player scores,
 *       training periods, sessions and index snapshots).
 *       map_demands and adjustments are keyed by _id, which needs no index of its own.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { ensureIndexes as buildIndexes, type IndexSpec } from "@haruhimemoe/next-kit/mongo";
import { counterTtlIndex } from "@haruhimemoe/next-kit/server";
import type { Db } from "mongodb";
import {
  INDEX_SNAPSHOTS_COLLECTION,
  MAP_CATALOG_COLLECTION,
  MATCH_CACHE_COLLECTION,
  PLAYER_SCORES_COLLECTION,
  POOL_PRACTICE_COLLECTION,
  RATE_LIMITS_COLLECTION,
  READ_JOBS_COLLECTION,
  SAVED_POOLS_COLLECTION,
  TEAMS_COLLECTION,
  TRAINING_PERIODS_COLLECTION,
  TRAINING_SESSIONS_COLLECTION,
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
  // sources: due read jobs, jobs by player name (profile lookups), and a player's scores newest first (also the account delete).
  {
    collection: READ_JOBS_COLLECTION,
    key: { nextAt: 1 },
    partialFilterExpression: { state: "running" },
  },
  { collection: READ_JOBS_COLLECTION, key: { name: 1 } },
  { collection: PLAYER_SCORES_COLLECTION, key: { osuId: 1, "score.endedAt": -1 } },
  // periods: a player's periods newest first, sessions by period and day, snapshots by day.
  { collection: TRAINING_PERIODS_COLLECTION, key: { ownerId: 1, start: -1 } },
  { collection: TRAINING_SESSIONS_COLLECTION, key: { ownerId: 1, periodId: 1, date: 1 } },
  { collection: INDEX_SNAPSHOTS_COLLECTION, key: { ownerId: 1, at: 1 } },
];

/**
 * @function ensureIndexes
 * @param db {Db} the train database
 * @returns {Promise<void>} every index built, or skipped and logged (never thrown)
 */
export const ensureIndexes = async (db: Db): Promise<void> => {
  await buildIndexes(db, RAW_INDEXES);
};
