/**
 * @file src/services/owned.ts
 * @desc A player's rows in the collections they own (saved pools, pool practice, teams,
 *       training periods, sessions, index snapshots), all keyed by ownerId = osu! id, plus their
 *       read job (_id = osu! id) and read scores (osuId): read for the account export, deleted
 *       with the account.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import {
  OWNED_COLLECTIONS,
  PLAYER_SCORES_COLLECTION,
  QUERY_TIME_MS,
  READ_JOBS_COLLECTION,
} from "@/constants/db";
import { connectedDb } from "@/lib/db";

/** Collections keyed by the player rather than ownerId, with the filter that finds their rows. */
const PLAYER_KEYED = [
  { name: READ_JOBS_COLLECTION, filter: (osuId: number) => ({ _id: osuId }) },
  { name: PLAYER_SCORES_COLLECTION, filter: (osuId: number) => ({ osuId }) },
] as const;

/** One owned collection's name. */
export type OwnedCollection =
  | (typeof OWNED_COLLECTIONS)[number]
  | (typeof PLAYER_KEYED)[number]["name"];

const queries = (osuId: number): { name: OwnedCollection; filter: object }[] => [
  ...OWNED_COLLECTIONS.map((name) => ({ name, filter: { ownerId: osuId } })),
  ...PLAYER_KEYED.map((c) => ({ name: c.name, filter: c.filter(osuId) })),
];

/**
 * @function exportOwned
 * @param osuId {number} the owner
 * @returns {Promise<Record<OwnedCollection, object[]>>} every row they own, per collection
 */
export const exportOwned = async (osuId: number): Promise<Record<OwnedCollection, object[]>> => {
  const db = await connectedDb();
  const all = queries(osuId);
  const rows = await Promise.all(
    all.map(({ name, filter }) =>
      db.collection(name).find(filter, { maxTimeMS: QUERY_TIME_MS }).toArray(),
    ),
  );
  return Object.fromEntries(all.map(({ name }, i) => [name, rows[i] ?? []])) as Record<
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
    queries(osuId).map(({ name, filter }) => db.collection(name).deleteMany(filter)),
  );
};
