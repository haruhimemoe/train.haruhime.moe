/**
 * @file src/services/index-snapshots.ts
 * @desc One skill index snapshot per player per day (index_snapshots, "<osuId>:<YYYY-MM-DD>"
 *       in UTC), written when the player opens /me or a period page, so a period can show how
 *       each goal moved. Reads the latest snapshot and the first one from a given day on.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { INDEX_SNAPSHOTS_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { connectedDb } from "@/lib/db";
import type { ProfileWithSamples } from "@/services/profile";
import type { IndexValues } from "@/utils/period-goals";
import { currentIndexValues } from "@/utils/skill-ids";

/** A stored snapshot. */
export type SnapshotRow = IndexValues & { _id: string; ownerId: number; at: Date };

const collection = async () =>
  (await connectedDb()).collection<SnapshotRow>(INDEX_SNAPSHOTS_COLLECTION);

/**
 * @function indexValues
 * @param result {ProfileWithSamples} a profile result
 * @returns {IndexValues | null} its skill and sub-skill indexes, null without an index
 */
export const indexValues = (result: ProfileWithSamples): IndexValues | null => {
  if (result.status !== "ok" || !result.index) return null;
  const subIndex: Record<string, number | null> = {};
  for (const [id, read] of Object.entries(result.subSkills ?? {})) subIndex[id] = read.index;
  return { index: result.index, subIndex };
};

/**
 * @function saveSnapshot
 * @param ownerId {number} the player
 * @param values {IndexValues} their index now
 * @param now {Date} the time
 * @returns {Promise<void>} once today's row holds it (one row a day, the latest wins)
 */
export const saveSnapshot = async (
  ownerId: number,
  values: IndexValues,
  now: Date,
): Promise<void> => {
  const _id = `${ownerId}:${now.toISOString().slice(0, 10)}`;
  await (await collection()).updateOne(
    { _id },
    { $set: { ownerId, at: now, index: values.index, subIndex: values.subIndex } },
    { upsert: true },
  );
};

/**
 * @function recordVisit
 * @param ownerId {number} the signed-in player
 * @param result {ProfileWithSamples} their profile, already loaded by the page
 * @param now {Date} the time
 * @returns {Promise<IndexValues | null>} what was saved, null when there was no index to save
 */
export const recordVisit = async (
  ownerId: number,
  result: ProfileWithSamples,
  now: Date,
): Promise<IndexValues | null> => {
  const values = indexValues(result);
  if (values) await saveSnapshot(ownerId, values, now);
  return values;
};

const strip = (row: SnapshotRow | null): IndexValues | null =>
  row ? currentIndexValues({ index: row.index, subIndex: row.subIndex }) : null;

/**
 * @function latestSnapshot
 * @param ownerId {number} the player
 * @returns {Promise<IndexValues | null>} their newest snapshot
 */
export const latestSnapshot = async (ownerId: number): Promise<IndexValues | null> =>
  strip(
    await (await collection()).findOne({ ownerId }, { sort: { at: -1 }, maxTimeMS: QUERY_TIME_MS }),
  );

/**
 * @function firstSnapshotFrom
 * @param ownerId {number} the player
 * @param from {Date} the earliest time
 * @returns {Promise<IndexValues | null>} their first snapshot at or after it
 */
export const firstSnapshotFrom = async (ownerId: number, from: Date): Promise<IndexValues | null> =>
  strip(
    await (await collection()).findOne(
      { ownerId, at: { $gte: from } },
      { sort: { at: 1 }, maxTimeMS: QUERY_TIME_MS },
    ),
  );
