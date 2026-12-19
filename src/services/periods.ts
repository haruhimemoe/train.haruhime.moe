/**
 * @file src/services/periods.ts
 * @desc Training periods (training_periods) and their logged sessions (training_sessions), both
 *       keyed by ownerId (osu! id): list, read, create (MAX_PERIODS each), change, delete.
 *       Sessions live in period-sessions.ts. A new period keeps the player's latest index snapshot as its start.
 *       Deleting a period deletes its sessions.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { ObjectId } from "mongodb";
import {
  QUERY_TIME_MS,
  TRAINING_PERIODS_COLLECTION,
  TRAINING_SESSIONS_COLLECTION,
} from "@/constants/db";
import { MAX_PERIODS } from "@/constants/periods";
import { connectedDb } from "@/lib/db";
import type { PeriodBody, PeriodPatch } from "@/schemas/periods";
import { latestSnapshot } from "@/services/index-snapshots";
import type { IndexValues } from "@/utils/period-goals";
import { currentGoals, currentIndexValues } from "@/utils/skill-ids";

/** A stored period. Dates are YYYY-MM-DD. */
export type PeriodRow = {
  _id: ObjectId;
  ownerId: number;
  name: string;
  start: string;
  end: string;
  poolId?: string | null;
  tournament?: string | null;
  goals: string[];
  startIndex: IndexValues | null;
  createdAt: Date;
  updatedAt: Date;
};

/** A period as pages use it (string id). */
export type Period = Omit<PeriodRow, "_id"> & { id: string };

const periods = async () =>
  (await connectedDb()).collection<PeriodRow>(TRAINING_PERIODS_COLLECTION);
const sessions = async () => (await connectedDb()).collection(TRAINING_SESSIONS_COLLECTION);

/**
 * @function idOf
 * @param id {string} an untrusted id
 * @returns {ObjectId | null} the ObjectId, or null when it isn't one
 */
export const idOf = (id: string): ObjectId | null =>
  /^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null;

// Rows from before analysis 0.3 hold old skill ids: map them on read.
const toPeriod = ({ _id, ...rest }: PeriodRow): Period => ({
  id: _id.toHexString(),
  ...rest,
  goals: currentGoals(rest.goals ?? []),
  startIndex: currentIndexValues(rest.startIndex ?? null),
});

/**
 * @function listPeriods
 * @param ownerId {number} the owner
 * @returns {Promise<Period[]>} their periods, latest start first
 */
export const listPeriods = async (ownerId: number): Promise<Period[]> =>
  (
    await (
      await periods()
    )
      .find({ ownerId }, { maxTimeMS: QUERY_TIME_MS })
      .sort({ start: -1 })
      .limit(MAX_PERIODS)
      .toArray()
  ).map(toPeriod);

/**
 * @function getPeriod
 * @param ownerId {number} the owner
 * @param id {string} an untrusted period id
 * @returns {Promise<Period | null>} the period when it exists and is theirs
 */
export const getPeriod = async (ownerId: number, id: string): Promise<Period | null> => {
  const _id = idOf(id);
  if (!_id) return null;
  const row = await (await periods()).findOne({ _id, ownerId }, { maxTimeMS: QUERY_TIME_MS });
  return row ? toPeriod(row) : null;
};

/**
 * @function activePeriod
 * @param ownerId {number} the owner
 * @param today {string} today, YYYY-MM-DD
 * @returns {Promise<Period | null>} the period running today that started last
 */
export const activePeriod = async (ownerId: number, today: string): Promise<Period | null> => {
  const row = await (await periods()).findOne(
    { ownerId, start: { $lte: today }, end: { $gte: today } },
    { sort: { start: -1 }, maxTimeMS: QUERY_TIME_MS },
  );
  return row ? toPeriod(row) : null;
};

/**
 * @function createPeriod
 * @param ownerId {number} the owner
 * @param body {PeriodBody} the new period
 * @returns {Promise<Period | null>} the period, or null when they already keep MAX_PERIODS
 */
export const createPeriod = async (ownerId: number, body: PeriodBody): Promise<Period | null> => {
  const rows = await periods();
  if ((await rows.countDocuments({ ownerId }, { maxTimeMS: QUERY_TIME_MS })) >= MAX_PERIODS)
    return null;
  const now = new Date();
  const row: PeriodRow = {
    _id: new ObjectId(),
    ownerId,
    ...body,
    startIndex: await latestSnapshot(ownerId),
    createdAt: now,
    updatedAt: now,
  };
  await rows.insertOne(row);
  return toPeriod(row);
};

/**
 * @function updatePeriod
 * @param ownerId {number} the owner
 * @param id {string} the period (already checked to be theirs)
 * @param change {PeriodPatch} what changes
 * @returns {Promise<void>} once saved
 */
export const updatePeriod = async (
  ownerId: number,
  id: string,
  change: PeriodPatch,
): Promise<void> => {
  const _id = idOf(id);
  if (!_id) return;
  await (await periods()).updateOne(
    { _id, ownerId },
    { $set: { ...change, updatedAt: new Date() } },
  );
};

/**
 * @function deletePeriod
 * @param ownerId {number} the owner
 * @param id {string} an untrusted period id
 * @returns {Promise<boolean>} true when a period of theirs (and its sessions) was deleted
 */
export const deletePeriod = async (ownerId: number, id: string): Promise<boolean> => {
  const _id = idOf(id);
  if (!_id) return false;
  const { deletedCount } = await (await periods()).deleteOne({ _id, ownerId });
  if (deletedCount !== 1) return false;
  await (await sessions()).deleteMany({ ownerId, periodId: _id });
  return true;
};
