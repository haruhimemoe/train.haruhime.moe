/**
 * @file src/services/period-sessions.ts
 * @desc Logged practice sessions (training_sessions), keyed by ownerId (osu! id) and their
 *       period: list, read, create (MAX_SESSIONS a period), change, delete.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { ObjectId } from "mongodb";
import { QUERY_TIME_MS, TRAINING_SESSIONS_COLLECTION } from "@/constants/db";
import { MAX_SESSIONS } from "@/constants/periods";
import { connectedDb } from "@/lib/db";
import type { SessionBody, SessionPatch } from "@/schemas/periods";
import { idOf } from "@/services/periods";
import { currentId } from "@/utils/skill-ids";

/** A stored session. */
export type SessionRow = {
  _id: ObjectId;
  ownerId: number;
  periodId: ObjectId;
  date: string;
  minutes: number;
  focus: string;
  maps: number[];
  notes: string;
  feel?: number | null;
  createdAt: Date;
};

/** A session as pages use it (string ids). */
export type Session = Omit<SessionRow, "_id" | "periodId"> & { id: string; periodId: string };

const sessions = async () =>
  (await connectedDb()).collection<SessionRow>(TRAINING_SESSIONS_COLLECTION);

// Rows from before analysis 0.3 may focus on an old skill id: map it, or fall back to "other".
const toSession = ({ _id, periodId, ...rest }: SessionRow): Session => ({
  id: _id.toHexString(),
  periodId: periodId.toHexString(),
  ...rest,
  focus: currentId(rest.focus, ["other"]) ?? "other",
});

/**
 * @function listSessions
 * @param ownerId {number} the owner
 * @param periodId {string} the period
 * @returns {Promise<Session[]>} its sessions, newest day first
 */
export const listSessions = async (ownerId: number, periodId: string): Promise<Session[]> => {
  const _id = idOf(periodId);
  if (!_id) return [];
  return (
    await (
      await sessions()
    )
      .find({ ownerId, periodId: _id }, { maxTimeMS: QUERY_TIME_MS })
      .sort({ date: -1, createdAt: -1 })
      .limit(MAX_SESSIONS)
      .toArray()
  ).map(toSession);
};

/**
 * @function getSession
 * @param ownerId {number} the owner
 * @param periodId {string} the period
 * @param id {string} an untrusted session id
 * @returns {Promise<Session | null>} the session when it is theirs and in that period
 */
export const getSession = async (
  ownerId: number,
  periodId: string,
  id: string,
): Promise<Session | null> => {
  const _id = idOf(id);
  const period = idOf(periodId);
  if (!_id || !period) return null;
  const row = await (await sessions()).findOne(
    { _id, ownerId, periodId: period },
    { maxTimeMS: QUERY_TIME_MS },
  );
  return row ? toSession(row) : null;
};

/**
 * @function createSession
 * @param ownerId {number} the owner
 * @param periodId {string} the period (already checked to be theirs)
 * @param body {SessionBody} the session
 * @returns {Promise<Session | null>} the session, or null when the period has MAX_SESSIONS
 */
export const createSession = async (
  ownerId: number,
  periodId: string,
  body: SessionBody,
): Promise<Session | null> => {
  const period = idOf(periodId);
  if (!period) return null;
  const rows = await sessions();
  const count = await rows.countDocuments(
    { ownerId, periodId: period },
    { maxTimeMS: QUERY_TIME_MS },
  );
  if (count >= MAX_SESSIONS) return null;
  const row: SessionRow = {
    _id: new ObjectId(),
    ownerId,
    periodId: period,
    ...body,
    createdAt: new Date(),
  };
  await rows.insertOne(row);
  return toSession(row);
};

/**
 * @function updateSession
 * @param ownerId {number} the owner
 * @param id {string} the session (already checked to be theirs)
 * @param change {SessionPatch} what changes
 * @returns {Promise<void>} once saved
 */
export const updateSession = async (
  ownerId: number,
  id: string,
  change: SessionPatch,
): Promise<void> => {
  const _id = idOf(id);
  if (!_id) return;
  await (await sessions()).updateOne({ _id, ownerId }, { $set: change });
};

/**
 * @function deleteSession
 * @param ownerId {number} the owner
 * @param periodId {string} the period
 * @param id {string} an untrusted session id
 * @returns {Promise<boolean>} true when a session of theirs was deleted
 */
export const deleteSession = async (
  ownerId: number,
  periodId: string,
  id: string,
): Promise<boolean> => {
  const _id = idOf(id);
  const period = idOf(periodId);
  if (!_id || !period) return false;
  return (
    (await (await sessions()).deleteOne({ _id, ownerId, periodId: period })).deletedCount === 1
  );
};
