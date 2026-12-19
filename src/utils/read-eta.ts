/**
 * @file src/utils/read-eta.ts
 * @desc How long a background read has left: osu! calls to go at the reads budget, maps to
 *       rate at the download cap, one run a minute. Rounded up to whole runs.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { READ_STEP_MS, READS_MAX_CALLS, READS_MAX_DOWNLOADS } from "@/constants/sources";

/**
 * @function readEtaSeconds
 * @param callsLeft {number} osu! calls the job still needs (an estimate)
 * @param mapsLeft {number} maps not rated yet
 * @returns {number | null} seconds to go; null when nothing is left
 */
export const readEtaSeconds = (callsLeft: number, mapsLeft: number): number | null => {
  const calls = Math.max(0, callsLeft);
  const maps = Math.max(0, mapsLeft);
  if (calls === 0 && maps === 0) return null;
  const runs = Math.ceil(calls / READS_MAX_CALLS + maps / READS_MAX_DOWNLOADS);
  return (Math.max(1, runs) * READ_STEP_MS) / 1000;
};

/**
 * @function etaMinutes
 * @param seconds {number} seconds to go
 * @returns {number} whole minutes, at least 1
 */
export const etaMinutes = (seconds: number): number => Math.max(1, Math.round(seconds / 60));
