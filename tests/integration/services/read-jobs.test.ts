/**
 * @file tests/integration/services/read-jobs.test.ts
 * @desc Background reads with a fake score source: a view starts a job and restarts stale ones,
 *       a run steps the source and rates what it found until done, a refusing gate stops every
 *       call and backs the job off, and the call cap holds across jobs.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { describe, expect, it } from "vitest";
import { READ_JOBS_COLLECTION } from "@/constants/db";
import { READ_BACKOFF_MS, READ_STALE_MS, READS_MAX_CALLS } from "@/constants/sources";
import { getDb } from "@/lib/db";
import { OsuApiError } from "@/lib/osu";
import { runReads } from "@/services/read-jobs";
import type { ReadJob } from "@/services/read-status";
import { getReadStatus, noteRead } from "@/services/read-view";
import type { ScoreSource } from "@/services/score-sources/types";
import { storedScores } from "@/services/scores";
import { setupTestDb } from "../../helpers/db";
import { scoreOn, storeMaps } from "../../helpers/scores";

setupTestDb();

const NOW = new Date("2026-12-19T12:00:00Z");
const user = (osuId: number) => ({
  osuId,
  username: `P${osuId}`,
  avatarUrl: null,
  countryCode: null,
});
const job = async (osuId: number) =>
  getDb().collection<ReadJob>(READ_JOBS_COLLECTION).findOne({ _id: osuId });

/** One score per step on beatmap 100 + n, done after `steps`; counts calls through beforeCall. */
const fakeSource = (steps: number) => {
  const seen = { calls: 0 };
  const source: ScoreSource = {
    id: "osu",
    step: async (_osuId, cursor, { beforeCall }) => {
      if (!(await beforeCall())) throw new OsuApiError("budget", "spent");
      seen.calls++;
      const n = Number(cursor?.n ?? 0) + 1;
      return {
        scores: [{ score: scoreOn(n, 100 + n), source: "other" }],
        cursor: { n },
        done: n >= steps,
        checked: [100 + n],
        left: steps - n,
      };
    },
  };
  return { source, seen };
};

describe("read jobs", () => {
  it("starts a job on a view and restarts it once stale", async () => {
    const status = await noteRead(user(1), { scores: 3, mapsRated: 2, mapsTotal: 3 }, NOW);
    expect(status).toMatchObject({ state: "running", mapsRated: 2, mapsTotal: 3, scores: 3 });
    await getDb()
      .collection<ReadJob>(READ_JOBS_COLLECTION)
      .updateOne({ _id: 1 }, { $set: { sourceAt: 1, checked: { "7": 1 } } });
    await noteRead(user(1), { scores: 3, mapsRated: 2, mapsTotal: 3 }, NOW);
    expect((await job(1))?.sourceAt).toBe(1);
    const later = new Date(NOW.getTime() + READ_STALE_MS + 1);
    await noteRead(user(1), { scores: 3, mapsRated: 2, mapsTotal: 3 }, later);
    expect(await job(1)).toMatchObject({ sourceAt: 0, checked: { "7": 1 }, startedAt: later });
  });

  it("steps the source, stores what it finds and finishes once every map is rated", async () => {
    await storeMaps([101, 102, 103]);
    await noteRead(user(2), { scores: 0, mapsRated: 0, mapsTotal: 0 }, NOW);
    const { source, seen } = fakeSource(3);
    const run = await runReads({ now: NOW, gate: async () => true, sources: [source] });
    expect(run).toMatchObject({ jobs: 1, calls: 3, finished: 1 });
    expect(seen.calls).toBe(3);
    expect((await storedScores(2)).map((s) => s.score.beatmapId).sort()).toEqual([101, 102, 103]);
    expect(await getReadStatus(2)).toMatchObject({ state: "done", mapsRated: 3, mapsTotal: 3 });
  });

  it("makes no call once the gate refuses, and backs the job off", async () => {
    await noteRead(user(3), { scores: 0, mapsRated: 0, mapsTotal: 0 }, NOW);
    const { source, seen } = fakeSource(5);
    const run = await runReads({ now: NOW, gate: async () => false, sources: [source] });
    expect(run).toMatchObject({ jobs: 1, calls: 0, finished: 0 });
    expect(seen.calls).toBe(0);
    expect((await job(3))?.nextAt.getTime()).toBe(NOW.getTime() + READ_BACKOFF_MS);
    expect(await runReads({ now: NOW, gate: async () => true, sources: [source] })).toMatchObject({
      jobs: 0,
    });
  });

  it("never spends more than the run's calls across jobs", async () => {
    await storeMaps(Array.from({ length: 30 }, (_, i) => 101 + i));
    for (const id of [4, 5, 6])
      await noteRead(user(id), { scores: 0, mapsRated: 0, mapsTotal: 0 }, NOW);
    const { source, seen } = fakeSource(1000);
    const run = await runReads({ now: NOW, gate: async () => true, sources: [source] });
    expect(run.calls).toBeLessThanOrEqual(READS_MAX_CALLS);
    expect(seen.calls).toBe(run.calls);
    expect(run.finished).toBe(0);
  });
});
