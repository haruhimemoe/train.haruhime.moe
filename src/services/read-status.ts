/**
 * @file src/services/read-status.ts
 * @desc A player's background score read (one read_jobs row per player) and how far it got,
 *       as profile pages and the read progress slot show it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { OsuUser } from "@haruhimemoe/osu/shapes";
import type { SourceCursor } from "@/services/score-sources/types";
import { readEtaSeconds } from "@/utils/read-eta";

/**
 * A player's read: idle (no job), running or done, maps rated of the maps found so far, and
 * whether the sources are still finding maps (then mapsTotal will grow).
 */
export type ReadStatus = {
  state: "idle" | "running" | "done";
  mapsRated: number;
  mapsTotal: number;
  finding: boolean;
  scores: number;
  etaSeconds: number | null;
};

/** Where a job is: the inline read, a source's phase, or rating the maps found. */
export type ReadPhase = "inline" | "most_played" | "map_scores" | "rating";

/** A read_jobs row. `sourceAt` indexes the built sources; past the end means rating. */
export type ReadJob = {
  _id: number;
  state: "running" | "done";
  phase: ReadPhase;
  sourceAt: number;
  cursor: SourceCursor | null;
  scoresFound: number;
  mapsTotal: number;
  mapsRated: number;
  /** osu! calls the sources still expect to make (an estimate, for the ETA). */
  callsLeft: number;
  /** Calls plus downloads background runs made so far, for the ETA's pace. */
  workDone?: number;
  /** Beatmap id to when its user scores were last asked for (ms). */
  checked: Record<string, number>;
  /** The osu! user as last read, so a page can show them while osu!'s budget is spent. */
  user: OsuUser;
  /** The username in lower case, to find the job by name. */
  name: string;
  nextAt: Date;
  startedAt: Date;
  updatedAt: Date;
  error?: string;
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
  finding: false,
  scores,
  etaSeconds: null,
});

/**
 * @function statusOf
 * @param job {ReadJob | null} the stored job
 * @returns {ReadStatus} what the progress slot shows
 */
export const statusOf = (job: ReadJob | null): ReadStatus => {
  if (!job) return idleRead(0);
  const mapsTotal = Math.max(job.mapsTotal, job.mapsRated);
  const running = job.state === "running";
  const pace = { work: job.workDone ?? 0, ms: job.updatedAt.getTime() - job.startedAt.getTime() };
  return {
    state: job.state,
    mapsRated: job.mapsRated,
    mapsTotal,
    finding: running && job.phase !== "rating",
    scores: job.scoresFound,
    etaSeconds: running ? readEtaSeconds(job.callsLeft, mapsTotal - job.mapsRated, pace) : null,
  };
};
