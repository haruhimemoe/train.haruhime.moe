/**
 * @file src/services/read-view.ts
 * @desc The read job as profile views see it: noteRead records what a view read and keeps a
 *       job running (new, stale or due for a refresh), findReadJob finds a player's job (and
 *       their last read user) by id or name, getReadStatus answers the progress route.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { OsuUser } from "@haruhimemoe/osu/shapes";
import { READ_JOBS_COLLECTION } from "@/constants/db";
import { READ_REFRESH_MS, READ_STALE_MS, READS_MAX_CALLS } from "@/constants/sources";
import { connectedDb } from "@/lib/db";
import type { DemandWant } from "@/services/demands";
import { type ReadJob, type ReadStatus, statusOf } from "@/services/read-status";
import type { SourcedScore } from "@/services/score-sources/types";
import { demandKey } from "@/utils/samples";

/**
 * @function readJobs
 * @returns {Promise<Collection<ReadJob>>} the read_jobs collection
 */
export const readJobs = async () => (await connectedDb()).collection<ReadJob>(READ_JOBS_COLLECTION);

/**
 * @function wantsOf
 * @param scores {readonly SourcedScore[]} a player's scores
 * @returns {DemandWant[]} each map and mods once
 */
export const wantsOf = (scores: readonly SourcedScore[]): DemandWant[] => [
  ...new Map(
    scores.map((s) => {
      const key = demandKey(s.score.beatmapId, s.score.mods);
      return [
        key,
        {
          key,
          beatmapId: s.score.beatmapId,
          mods: s.score.mods,
          checksum: s.score.beatmap?.checksum ?? null,
        },
      ] as const;
    }),
  ).values(),
];

/**
 * @function findReadJob
 * @param who {number | string} an osu! id or username
 * @returns {Promise<ReadJob | null>} the player's job, which carries their last read user
 */
export const findReadJob = async (who: number | string): Promise<ReadJob | null> =>
  (await readJobs()).findOne(
    typeof who === "number" ? { _id: who } : { name: who.trim().toLowerCase() },
  );

/**
 * @function getReadStatus
 * @param osuId {number} the player
 * @returns {Promise<ReadStatus>} their read's progress (idle without a job)
 */
export const getReadStatus = async (osuId: number): Promise<ReadStatus> =>
  statusOf(await (await readJobs()).findOne({ _id: osuId }));

/** What a profile view read: the scores it built from, maps rated of the total. */
export type ViewRead = { scores: number; mapsRated: number; mapsTotal: number };

const freshJob = (user: OsuUser, seen: ViewRead, now: Date): ReadJob => ({
  _id: user.osuId,
  state: "running",
  phase: "most_played",
  sourceAt: 0,
  cursor: null,
  scoresFound: seen.scores,
  mapsTotal: seen.mapsTotal,
  mapsRated: seen.mapsRated,
  callsLeft: READS_MAX_CALLS,
  checked: {},
  user,
  name: user.username.toLowerCase(),
  nextAt: now,
  startedAt: now,
  updatedAt: now,
});

/**
 * @function noteRead
 * @param user {OsuUser} the player just viewed
 * @param seen {ViewRead} what the view read
 * @param now {Date} the time
 * @returns {Promise<ReadStatus>} the job's progress. Starts a job when there is none, a
 *          running one is older than READ_STALE_MS or a done one older than READ_REFRESH_MS
 *          (keeping which maps were asked about); a done job with maps left goes back to rating.
 */
export const noteRead = async (user: OsuUser, seen: ViewRead, now: Date): Promise<ReadStatus> => {
  const rows = await readJobs();
  const job = await rows.findOne({ _id: user.osuId });
  const age = job ? now.getTime() - job.startedAt.getTime() : 0;
  let next: ReadJob;
  if (!job || (job.state === "running" ? age > READ_STALE_MS : age > READ_REFRESH_MS)) {
    next = { ...freshJob(user, seen, now), checked: job?.checked ?? {} };
  } else {
    next = {
      ...job,
      user,
      name: user.username.toLowerCase(),
      scoresFound: Math.max(job.scoresFound, seen.scores),
      mapsTotal: Math.max(job.mapsTotal, seen.mapsTotal),
      mapsRated: Math.max(job.mapsRated, seen.mapsRated),
      updatedAt: now,
    };
    if (job.state === "done" && seen.mapsRated < seen.mapsTotal)
      next = { ...next, state: "running", phase: "rating", nextAt: now };
  }
  await rows.replaceOne({ _id: user.osuId }, next, { upsert: true });
  return statusOf(next);
};
