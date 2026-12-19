/**
 * @file src/constants/periods.ts
 * @desc Limits for training periods and their session log: lengths, counts and the write limit.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

/** Most periods one player keeps. */
export const MAX_PERIODS = 20;

/** Most sessions in one period. */
export const MAX_SESSIONS = 500;

/** Longest period, in days from start to end. */
export const MAX_PERIOD_DAYS = 366;

/** Most goals on a period. */
export const MAX_GOALS = 6;

/** Most beatmap ids on one session. */
export const MAX_SESSION_MAPS = 40;

/** Longest session, in minutes. */
export const MAX_SESSION_MINUTES = 600;

/** Longest session note. */
export const MAX_SESSION_NOTES = 1000;

/** Period and session writes (create, change, delete), per user. */
export const PERIOD_WRITES = { scope: "period-writes", limit: 30, windowSeconds: 60 } as const;
