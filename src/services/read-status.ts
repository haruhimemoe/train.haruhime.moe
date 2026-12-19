/**
 * @file src/services/read-status.ts
 * @desc How far a player's background score read got, as profile pages and the read progress
 *       slot show it. Foundation sets the shape; the sources slice fills it from read_jobs.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

/** A player's read: idle (no job), running or done, maps rated of the total, scores found. */
export type ReadStatus = {
  state: "idle" | "running" | "done";
  mapsRated: number;
  mapsTotal: number;
  scores: number;
  etaSeconds: number | null;
};

/**
 * @function idleRead
 * @param scores {number} scores read so far
 * @returns {ReadStatus} a read with no background job
 */
export const idleRead = (scores: number): ReadStatus => ({
  state: "idle",
  mapsRated: 0,
  mapsTotal: 0,
  scores,
  etaSeconds: null,
});
