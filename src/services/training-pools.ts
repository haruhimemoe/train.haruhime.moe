/**
 * @file src/services/training-pools.ts
 * @desc Saved training pools: reading what a player typed (a pasted pool, or a pools.haruhime.moe
 *       link or id, read from there), saving it (at most MAX_SAVED_POOLS per player), listing,
 *       reading one for its owner, and deleting one with its practice.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { randomBytes } from "node:crypto";
import { POOL_PRACTICE_COLLECTION, QUERY_TIME_MS, SAVED_POOLS_COLLECTION } from "@/constants/db";
import { MAX_SAVED_POOLS } from "@/constants/training";
import { connectedDb } from "@/lib/db";
import { fetchPublicPool } from "@/lib/pools-import";
import {
  fromPoolsSlots,
  type PoolMap,
  type PoolTextError,
  parsePoolText,
  poolsIdOf,
} from "@/utils/pool-text";

/** A saved pool. */
export type SavedPool = {
  _id: string;
  ownerId: number;
  name: string;
  source: "text" | "pools";
  sourceId?: string;
  maps: PoolMap[];
  importedAt: Date;
};

/** What a player's input read as. */
export type PoolInput =
  | {
      ok: true;
      name: string;
      source: "text" | "pools";
      sourceId?: string;
      maps: PoolMap[];
      errors: PoolTextError[];
    }
  | { ok: false; reason: string; errors: PoolTextError[] };

const pools = async () => (await connectedDb()).collection<SavedPool>(SAVED_POOLS_COLLECTION);

/**
 * @function readPoolInput
 * @param input {string} a pasted pool, or a pools.haruhime.moe link or id
 * @param name {string | undefined} the name the player gave
 * @returns {Promise<PoolInput>} the maps (with any bad lines), or why there are none
 */
export const readPoolInput = async (input: string, name?: string): Promise<PoolInput> => {
  const poolsId = input.includes("\n") ? null : poolsIdOf(input);
  if (poolsId) {
    const pool = await fetchPublicPool(poolsId);
    if (!pool)
      return { ok: false, reason: "That pool isn't public on pools.haruhime.moe.", errors: [] };
    const read = fromPoolsSlots(pool.slots);
    if (read.maps.length === 0)
      return { ok: false, reason: "That pool has no maps.", errors: read.errors };
    return { ok: true, name: name || pool.name, source: "pools", sourceId: pool.id, ...read };
  }
  const read = parsePoolText(input);
  if (read.maps.length === 0) return { ok: false, reason: "No maps found.", errors: read.errors };
  return { ok: true, name: name || "My pool", source: "text", ...read };
};

/**
 * @function savePool
 * @param ownerId {number} the player's osu! id
 * @param input {Extract<PoolInput, { ok: true }>} what they imported
 * @param now {Date} the import time (practice counts from here)
 * @returns {Promise<SavedPool | null>} the saved pool, or null when they already have MAX_SAVED_POOLS
 */
export const savePool = async (
  ownerId: number,
  input: Extract<PoolInput, { ok: true }>,
  now: Date,
): Promise<SavedPool | null> => {
  const rows = await pools();
  if ((await rows.countDocuments({ ownerId }, { maxTimeMS: QUERY_TIME_MS })) >= MAX_SAVED_POOLS) {
    return null;
  }
  const pool: SavedPool = {
    _id: randomBytes(9).toString("base64url"),
    ownerId,
    name: input.name,
    source: input.source,
    ...(input.sourceId ? { sourceId: input.sourceId } : {}),
    maps: input.maps,
    importedAt: now,
  };
  await rows.insertOne(pool);
  return pool;
};

/**
 * @function listPools
 * @param ownerId {number} the player
 * @returns {Promise<SavedPool[]>} their pools, newest first
 */
export const listPools = async (ownerId: number): Promise<SavedPool[]> =>
  (await pools())
    .find({ ownerId }, { maxTimeMS: QUERY_TIME_MS })
    .sort({ importedAt: -1 })
    .limit(MAX_SAVED_POOLS)
    .toArray();

/** A pool for its owner, or why not. */
export type OwnedPool =
  | { status: "ok"; pool: SavedPool }
  | { status: "missing" }
  | { status: "forbidden" };

/**
 * @function getOwnedPool
 * @param id {string} an untrusted pool id
 * @param ownerId {number} who asks
 * @returns {Promise<OwnedPool>} the pool, "missing", or "forbidden" when it's someone else's
 */
export const getOwnedPool = async (id: string, ownerId: number): Promise<OwnedPool> => {
  if (!/^[\w-]{1,32}$/.test(id)) return { status: "missing" };
  const pool = await (await pools()).findOne({ _id: id }, { maxTimeMS: QUERY_TIME_MS });
  if (!pool) return { status: "missing" };
  return pool.ownerId === ownerId ? { status: "ok", pool } : { status: "forbidden" };
};

/**
 * @function deletePool
 * @param id {string} the pool (already checked to be the owner's)
 * @returns {Promise<void>} once the pool and its practice are gone
 */
export const deletePool = async (id: string): Promise<void> => {
  const db = await connectedDb();
  await Promise.all([
    db.collection<SavedPool>(SAVED_POOLS_COLLECTION).deleteOne({ _id: id }),
    db.collection(POOL_PRACTICE_COLLECTION).deleteMany({ poolId: id }),
  ]);
};
