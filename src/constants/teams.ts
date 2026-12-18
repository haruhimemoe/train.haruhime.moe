/**
 * @file src/constants/teams.ts
 * @desc Limits for teams: size, how many a player keeps, how long a member's profile snapshot
 *       stays fresh, and the write limit.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** Fewest players in a team. */
export const MIN_MEMBERS = 2;

/** Most players in a team. */
export const MAX_MEMBERS = 8;

/** Most teams (ours and opponents) one player keeps. */
export const MAX_TEAMS = 20;

/** A member's saved profile is read again after this long. */
export const SNAPSHOT_TTL_MS = 6 * 60 * 60 * 1000;

/** Team writes (create, change, delete), per user. */
export const TEAM_WRITES = { scope: "team-writes", limit: 10, windowSeconds: 60 } as const;
