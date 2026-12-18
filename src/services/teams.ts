/**
 * @file src/services/teams.ts
 * @desc Saved teams (ours and opponents) in the teams collection, keyed by ownerId (osu! id):
 *       list, read, create (at most MAX_TEAMS each), change, delete, and each member's profile
 *       snapshot, kept for SNAPSHOT_TTL_MS so a team page doesn't read every member each view.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import type { Profile } from "@haruhimemoe/analysis";
import { ObjectId } from "mongodb";
import { QUERY_TIME_MS, TEAMS_COLLECTION } from "@/constants/db";
import { MAX_TEAMS, SNAPSHOT_TTL_MS } from "@/constants/teams";
import { connectedDb } from "@/lib/db";
import type { MemberRef } from "@/services/team-members";

/** A member's saved profile; null when they had no scores to read. */
export type Snapshot = { profile: Profile | null; takenAt: Date };

/** A stored member. */
export type TeamMember = MemberRef & { snapshot?: Snapshot };

/** Ours or an opponent. */
export type TeamKind = "ours" | "opponent";

/** A stored team. */
export type TeamRow = {
  _id: ObjectId;
  ownerId: number;
  name: string;
  kind: TeamKind;
  members: TeamMember[];
  updatedAt: Date;
};

/** A team as pages use it (string id). */
export type Team = Omit<TeamRow, "_id"> & { id: string };

const collection = async () => (await connectedDb()).collection<TeamRow>(TEAMS_COLLECTION);

const toTeam = ({ _id, ...rest }: TeamRow): Team => ({ id: _id.toHexString(), ...rest });

const idOf = (id: string): ObjectId | null => (ObjectId.isValid(id) ? new ObjectId(id) : null);

/**
 * @function listTeams
 * @param ownerId {number} the owner
 * @returns {Promise<Team[]>} their teams, last changed first
 */
export const listTeams = async (ownerId: number): Promise<Team[]> =>
  (
    await (
      await collection()
    )
      .find({ ownerId }, { maxTimeMS: QUERY_TIME_MS })
      .sort({ updatedAt: -1 })
      .limit(MAX_TEAMS)
      .toArray()
  ).map(toTeam);

/**
 * @function getTeam
 * @param ownerId {number} the owner
 * @param id {string} the team id
 * @returns {Promise<Team | null>} the team when it exists and is theirs
 */
export const getTeam = async (ownerId: number, id: string): Promise<Team | null> => {
  const _id = idOf(id);
  if (!_id) return null;
  const row = await (await collection()).findOne({ _id, ownerId }, { maxTimeMS: QUERY_TIME_MS });
  return row ? toTeam(row) : null;
};

/**
 * @function createTeam
 * @param ownerId {number} the owner
 * @param team {{ name: string; kind: TeamKind; members: MemberRef[] }} the new team
 * @returns {Promise<Team | null>} the team, or null when they already keep MAX_TEAMS
 */
export const createTeam = async (
  ownerId: number,
  team: { name: string; kind: TeamKind; members: MemberRef[] },
): Promise<Team | null> => {
  const rows = await collection();
  if ((await rows.countDocuments({ ownerId }, { maxTimeMS: QUERY_TIME_MS })) >= MAX_TEAMS)
    return null;
  const row: TeamRow = { _id: new ObjectId(), ownerId, ...team, updatedAt: new Date() };
  await rows.insertOne(row);
  return toTeam(row);
};

/**
 * @function updateTeam
 * @param ownerId {number} the owner
 * @param id {string} the team id
 * @param change {Partial<Pick<Team, "name" | "kind">> & { members?: MemberRef[] }} what changes;
 *        members who stay keep their snapshot
 * @returns {Promise<Team | null>} the changed team, or null when it isn't theirs
 */
export const updateTeam = async (
  ownerId: number,
  id: string,
  change: Partial<Pick<Team, "name" | "kind">> & { members?: MemberRef[] },
): Promise<Team | null> => {
  const current = await getTeam(ownerId, id);
  if (!current) return null;
  const kept = new Map(current.members.map((m) => [m.osuId, m]));
  const members = change.members?.map((m) => ({ ...kept.get(m.osuId), ...m }));
  const next = { ...change, ...(members ? { members } : {}), updatedAt: new Date() };
  await (await collection()).updateOne({ _id: new ObjectId(id), ownerId }, { $set: next });
  return { ...current, ...next };
};

/**
 * @function deleteTeam
 * @param ownerId {number} the owner
 * @param id {string} the team id
 * @returns {Promise<boolean>} true when a team of theirs was deleted
 */
export const deleteTeam = async (ownerId: number, id: string): Promise<boolean> => {
  const _id = idOf(id);
  if (!_id) return false;
  return (await (await collection()).deleteOne({ _id, ownerId })).deletedCount === 1;
};

/**
 * @function staleMember
 * @param team {Team} a team
 * @param now {Date} the time
 * @returns {TeamMember | null} the member to read next: one never read first, then the oldest
 *          snapshot past SNAPSHOT_TTL_MS; null when all are fresh
 */
export const staleMember = (team: Team, now: Date): TeamMember | null => {
  const never = team.members.find((m) => !m.snapshot);
  if (never) return never;
  const old = team.members
    .filter((m) => m.snapshot && now.getTime() - m.snapshot.takenAt.getTime() > SNAPSHOT_TTL_MS)
    .sort((a, b) => (a.snapshot?.takenAt.getTime() ?? 0) - (b.snapshot?.takenAt.getTime() ?? 0));
  return old[0] ?? null;
};

/**
 * @function saveSnapshot
 * @param ownerId {number} the owner
 * @param id {string} the team id
 * @param osuId {number} the member
 * @param snapshot {Snapshot} their profile now
 * @returns {Promise<void>} once saved (updatedAt is left alone)
 */
export const saveSnapshot = async (
  ownerId: number,
  id: string,
  osuId: number,
  snapshot: Snapshot,
): Promise<void> => {
  const _id = idOf(id);
  if (!_id) return;
  await (await collection()).updateOne(
    { _id, ownerId, "members.osuId": osuId },
    { $set: { "members.$.snapshot": snapshot } },
  );
};
