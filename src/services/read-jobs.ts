/**
 * @file src/services/read-jobs.ts
 * @desc Background score reads. A profile view keeps a running job (src/services/read-view.ts);
 *       runReads, from the reads cron, advances up to READS_MAX_JOBS due jobs: each
 *       score source one step at a time under the "reads" osu! budget (READS_MAX_CALLS calls a
 *       run across every job), then rates the maps found (READS_MAX_DOWNLOADS .osu downloads a
 *       run). A job waits a minute between runs, five after a spent budget.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import {
  MAP_RECHECK_MS,
  READ_BACKOFF_MS,
  READ_STEP_MS,
  READS_MAX_CALLS,
  READS_MAX_DOWNLOADS,
  READS_MAX_JOBS,
  READS_SUBJECT,
} from "@/constants/sources";
import { OsuApiError, osuBudget } from "@/lib/osu";
import { getDemands } from "@/services/demands";
import type { ReadJob, ReadPhase } from "@/services/read-status";
import { readJobs, wantsOf } from "@/services/read-view";
import { scoreSources } from "@/services/score-sources";
import type { ScoreSource, SourcedScore } from "@/services/score-sources/types";
import { saveScores, storedScores } from "@/services/scores";

/** A run's options; tests pass their own gate, sources, budgets and time. */
export type ReadRunOptions = {
  now?: Date;
  gate?: () => Promise<boolean>;
  sources?: readonly ScoreSource[];
  maxCalls?: number;
  maxDownloads?: number;
};

/** What a run did. */
export type ReadRun = { jobs: number; calls: number; downloads: number; finished: number };

type Shared = { calls: number; downloads: number; maxCalls: number; maxDownloads: number };

const phaseOf = (job: ReadJob, sources: readonly ScoreSource[]): ReadPhase => {
  if (job.sourceAt >= sources.length) return "rating";
  const phase = job.cursor?.phase;
  return phase === "map_scores" ? "map_scores" : "most_played";
};

const coveredMaps = (scores: readonly SourcedScore[], job: ReadJob, now: Date): Set<number> => {
  const covered = new Set(
    scores
      .filter((s) => s.source === "pinned" || s.source === "best")
      .map((s) => s.score.beatmapId),
  );
  for (const [id, at] of Object.entries(job.checked))
    if (now.getTime() - at < MAP_RECHECK_MS) covered.add(Number(id));
  return covered;
};

const advance = async (
  start: ReadJob,
  sources: readonly ScoreSource[],
  gate: () => Promise<boolean>,
  shared: Shared,
  callCap: number,
  now: Date,
): Promise<ReadJob> => {
  // Drop checks older than MAP_RECHECK_MS so a job's checked map stays bounded across refreshes.
  const checked = Object.fromEntries(
    Object.entries(start.checked).filter(([, at]) => now.getTime() - at < MAP_RECHECK_MS),
  );
  let job = { ...start, checked };
  let stopped = false;
  let refused = false;
  let calls = 0;
  const beforeCall = async () => {
    if (calls >= callCap || shared.calls >= shared.maxCalls) return false;
    if (!(await gate())) {
      refused = true;
      return false;
    }
    calls++;
    shared.calls++;
    return true;
  };
  let scores = await storedScores(job._id);
  const covered = coveredMaps(scores, job, now);
  while (job.sourceAt < sources.length && !stopped) {
    const source = sources[job.sourceAt] as ScoreSource;
    try {
      const step = await source.step(job._id, job.cursor, { beforeCall, covered });
      await saveScores(job._id, step.scores, { now, keepSource: true });
      for (const id of step.checked ?? []) {
        job.checked[String(id)] = now.getTime();
        covered.add(id);
      }
      job.callsLeft = step.left ?? job.callsLeft;
      job = step.done
        ? { ...job, sourceAt: job.sourceAt + 1, cursor: null }
        : { ...job, cursor: step.cursor };
    } catch (error) {
      if (error instanceof OsuApiError && error.code === "budget") {
        stopped = true;
        break;
      }
      console.error(`[reads] ${source.id} ${job._id}`, error);
      job = { ...job, sourceAt: job.sourceAt + 1, cursor: null, error: String(error) };
    }
  }
  if (job.sourceAt >= sources.length) job.callsLeft = 0;
  scores = await storedScores(job._id);
  const wants = wantsOf(scores);
  const room = shared.maxDownloads - shared.downloads;
  const { found, pending, tried } = await getDemands(wants, room, { refreshStale: true });
  shared.downloads += tried;
  const done = job.sourceAt >= sources.length && pending === 0;
  return {
    ...job,
    state: done ? "done" : "running",
    phase: phaseOf(job, sources),
    scoresFound: scores.length,
    mapsTotal: wants.length,
    mapsRated: found.size,
    workDone: (start.workDone ?? 0) + calls + tried,
    nextAt: new Date(now.getTime() + (refused ? READ_BACKOFF_MS : READ_STEP_MS)),
    updatedAt: now,
  };
};

/**
 * @function runReads
 * @param options {ReadRunOptions} the time, and (tests) the gate, sources and budgets
 * @returns {Promise<ReadRun>} jobs advanced, osu! calls and downloads spent, jobs finished
 */
export const runReads = async (options: ReadRunOptions = {}): Promise<ReadRun> => {
  const now = options.now ?? new Date();
  const sources = options.sources ?? scoreSources();
  const gate = options.gate ?? osuBudget.gate(READS_SUBJECT);
  const shared: Shared = {
    calls: 0,
    downloads: 0,
    maxCalls: Math.min(READS_MAX_CALLS, options.maxCalls ?? READS_MAX_CALLS),
    maxDownloads: Math.min(READS_MAX_DOWNLOADS, options.maxDownloads ?? READS_MAX_DOWNLOADS),
  };
  const rows = await readJobs();
  const due = await rows
    .find({ state: "running", nextAt: { $lte: now } })
    .sort({ nextAt: 1 })
    .limit(READS_MAX_JOBS)
    .toArray();
  const callCap = Math.ceil(shared.maxCalls / Math.max(1, due.length));
  let finished = 0;
  for (const job of due) {
    const next = await advance(job, sources, gate, shared, callCap, now);
    if (next.state === "done") finished++;
    await rows.replaceOne({ _id: job._id }, next);
  }
  return { jobs: due.length, calls: shared.calls, downloads: shared.downloads, finished };
};
