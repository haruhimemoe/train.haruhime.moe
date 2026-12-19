/**
 * @file tests/helpers/db.ts
 * @desc setupTestDb(): next-kit's per-file database hooks with train's connect, database and
 *       collections: each test starts with every train collection empty, and the client closes
 *       after the file. The hub's identity users and sessions (which tests/helpers/auth.ts
 *       writes, standing in for the hub) are emptied too.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Fri Dec 18, 2026
 */

import { setupTestDb as setupKitDb } from "@haruhimemoe/next-kit/testing";
import { beforeEach } from "vitest";
import { closeDb, connectDb, getDb, getIdentityDb } from "@/lib/db";

/** Every collection train writes. */
const COLLECTIONS = [
  "rate_limits",
  "map_demands",
  "adjustments",
  "map_catalog",
  "catalog_cursor",
  "match_cache",
  "saved_pools",
  "pool_practice",
  "teams",
  "read_jobs",
  "player_scores",
  ...["training_periods", "training_sessions", "index_snapshots"],
];

/** The identity collections the session reader reads. */
const IDENTITY_COLLECTIONS = ["user", "session"];

/**
 * @function setupTestDb
 * @returns {void} registers beforeEach (connect, then clear) and afterAll (close) hooks
 */
export const setupTestDb = (): void => {
  setupKitDb({ connect: connectDb, db: getDb, close: closeDb, collections: COLLECTIONS });
  beforeEach(async () => {
    const identity = getIdentityDb();
    await Promise.all(IDENTITY_COLLECTIONS.map((name) => identity.collection(name).deleteMany({})));
  });
};
