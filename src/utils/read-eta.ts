/**
 * @file src/utils/read-eta.ts
 * @desc How long a background read has left: osu! calls to go at the reads budget, maps to
 *       rate at the download cap, one run a minute. Once a job has done enough work, the pace it
 *       actually kept (shared budgets, backoffs) replaces the model. Rounded up to whole runs.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { READ_STEP_MS, READS_MAX_CALLS, READS_MAX_DOWNLOADS } from "@/constants/sources";

/** Work (calls plus downloads) a job must have done before its own pace is trusted. */
export const OBSERVED_MIN_WORK = 20;

/** What a job has done so far: calls plus downloads, over how long (ms). */
export type ReadPace = { work: number; ms: number };

/**
 * @function readEtaSeconds
 * @param callsLeft {number} osu! calls the job still needs (an estimate)
 * @param mapsLeft {number} maps not rated yet
 * @param pace {ReadPace} optional: the work done so far and the time it took
 * @returns {number | null} seconds to go; null when nothing is left
 */
export const readEtaSeconds = (
  callsLeft: number,
  mapsLeft: number,
  pace?: ReadPace,
): number | null => {
  const calls = Math.max(0, callsLeft);
  const maps = Math.max(0, mapsLeft);
  if (calls === 0 && maps === 0) return null;
  const model = calls / READS_MAX_CALLS + maps / READS_MAX_DOWNLOADS;
  const observed =
    pace && pace.work >= OBSERVED_MIN_WORK && pace.ms > 0
      ? ((calls + maps) * pace.ms) / pace.work / READ_STEP_MS
      : 0;
  const runs = Math.ceil(observed > 0 ? observed : model);
  return (Math.max(1, runs) * READ_STEP_MS) / 1000;
};

/**
 * @function etaMinutes
 * @param seconds {number} seconds to go
 * @returns {number} whole minutes, at least 1
 */
export const etaMinutes = (seconds: number): number => Math.max(1, Math.round(seconds / 60));
