/**
 * @file src/lib/db.ts
 * @desc train's MongoDB, from next-kit's createMongo: one MongoClient per process, built on first
 *       use (never at import, so builds and pages without a database need no env), Mongoose on
 *       the same client, state on globalThis so dev reloads don't leak clients, and a failed
 *       connect never cached. The database is always "train", whatever the URI says; the hub's
 *       "identity" database (users and sessions) sits on the same client, read-only for train's
 *       Atlas user, so train never builds an index there. The first connect builds train's raw
 *       indexes (src/lib/db-indexes.ts).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { createMongo } from "@haruhimemoe/next-kit/mongo";
import { getDatabaseUri } from "@/env";
import { ensureIndexes } from "@/lib/db-indexes";

/** The one database train uses. */
export const DB_NAME = "train";

/** The hub's identity database: train reads sessions and users there, never writes. */
export const IDENTITY_DB_NAME = "identity";

const mongo = createMongo({
  dbName: DB_NAME,
  identityDbName: IDENTITY_DB_NAME,
  globalKey: "__trainMongo",
  uri: getDatabaseUri,
  // train's own indexes only: its Atlas user can't write identity, the hub owns its indexes.
  onConnect: async ({ db }) => {
    await ensureIndexes(db);
  },
});

/** The shared client (connects lazily on first operation). */
export const getMongoClient = mongo.getMongoClient;

/** The train database on the shared client. */
export const getDb = mongo.getDb;

/** The hub's identity database on the shared client (read-only). */
export const getIdentityDb = mongo.getIdentityDb;

/** The Mongoose connection models register on (usable after connectDb). */
export const getModelConnection = mongo.getModelConnection;

/** Connects once: Mongoose attached and the raw indexes built. */
export const connectDb = mongo.connectDb;

/** The train database once connectDb has resolved. */
export const connectedDb = mongo.connectedDb;

/** Closes the client and forgets it (tests). */
export const closeDb = mongo.closeDb;
