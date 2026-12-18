/**
 * @file src/services/team-view.ts
 * @desc A team ready for analysis: reads at most one member's profile per call (the one never
 *       read, else the oldest past six hours) and saves it as their snapshot, then hands back the
 *       members that have a profile and how many are still waiting.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import type { Member } from "@haruhimemoe/analysis";
import { loadProfileWithSamples } from "@/lib/profile-request";
import { getTeam, saveSnapshot, staleMember, type Team } from "@/services/teams";

/** A team with its readable members. */
export type TeamView = {
  team: Team;
  members: Member[];
  waiting: number;
  noScores: string[];
  busy: boolean;
};

const refreshOne = async (team: Team, now: Date): Promise<{ team: Team; busy: boolean }> => {
  const stale = staleMember(team, now);
  if (!stale) return { team, busy: false };
  const result = await loadProfileWithSamples(stale.osuId);
  if (result.status === "busy") return { team, busy: true };
  const snapshot = { profile: result.status === "ok" ? result.profile : null, takenAt: now };
  await saveSnapshot(team.ownerId, team.id, stale.osuId, snapshot);
  const members = team.members.map((m) => (m.osuId === stale.osuId ? { ...m, snapshot } : m));
  return { team: { ...team, members }, busy: false };
};

/**
 * @function viewTeam
 * @param team {Team} a team already read
 * @param now {Date} the time
 * @returns {Promise<TeamView>} the team after one refresh, its members with a profile (by
 *          username), how many have none yet, who has no scores, and whether osu! was busy
 */
export const viewTeam = async (team: Team, now: Date): Promise<TeamView> => {
  const refreshed = await refreshOne(team, now);
  const t = refreshed.team;
  const members = t.members.flatMap((m): Member[] =>
    m.snapshot?.profile ? [{ id: m.username, profile: m.snapshot.profile }] : [],
  );
  return {
    team: t,
    members,
    waiting: t.members.filter((m) => !m.snapshot).length,
    noScores: t.members.filter((m) => m.snapshot && !m.snapshot.profile).map((m) => m.username),
    busy: refreshed.busy,
  };
};

/**
 * @function loadTeamView
 * @param ownerId {number} the owner
 * @param id {string} the team id
 * @returns {Promise<TeamView | null>} viewTeam of their team, or null when it isn't theirs
 */
export const loadTeamView = async (ownerId: number, id: string): Promise<TeamView | null> => {
  const team = await getTeam(ownerId, id);
  return team ? viewTeam(team, new Date()) : null;
};
