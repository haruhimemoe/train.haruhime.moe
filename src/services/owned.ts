/**
 * @file src/services/owned.ts
 * @desc A player's rows in the collections they own (saved pools, pool practice, teams), all
 *       keyed by ownerId = osu! id: read for the account export, deleted with the account.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { OWNED_COLLECTIONS, QUERY_TIME_MS } from "@/constants/db";
import { connectedDb } from "@/lib/db";

/** One owned collection's name. */
export type OwnedCollection = (typeof OWNED_COLLECTIONS)[number];

/**
 * @function exportOwned
 * @param osuId {number} the owner
 * @returns {Promise<Record<OwnedCollection, object[]>>} every row they own, per collection
 */
export const exportOwned = async (osuId: number): Promise<Record<OwnedCollection, object[]>> => {
  const db = await connectedDb();
  const rows = await Promise.all(
    OWNED_COLLECTIONS.map((name) =>
      db.collection(name).find({ ownerId: osuId }, { maxTimeMS: QUERY_TIME_MS }).toArray(),
    ),
  );
  return Object.fromEntries(OWNED_COLLECTIONS.map((name, i) => [name, rows[i] ?? []])) as Record<
    OwnedCollection,
    object[]
  >;
};

/**
 * @function deleteOwned
 * @param osuId {number} the owner
 * @returns {Promise<void>} once every row they own is gone
 */
export const deleteOwned = async (osuId: number): Promise<void> => {
  const db = await connectedDb();
  await Promise.all(
    OWNED_COLLECTIONS.map((name) => db.collection(name).deleteMany({ ownerId: osuId })),
  );
};
