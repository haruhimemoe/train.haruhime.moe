/**
 * @file src/services/scores.ts
 * @desc A player's osu! standard scores for a profile: pinned (the ones they chose to show),
 *       best and recent with fails, each list from osu! under the request's budget gate. A
 *       score in more than one list keeps its first source (pinned, then best, then recent).
 *       Every score read (inline or by a background source) is kept in player_scores, so a
 *       profile can be built from them when osu!'s budget is spent.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { Source } from "@haruhimemoe/analysis";
import type { OsuScore } from "@haruhimemoe/osu/shapes";
import { PLAYER_SCORES_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { SCORE_LIMITS } from "@/constants/osu";
import { connectedDb } from "@/lib/db";
import { getOsuClient } from "@/lib/osu";
import type { SourcedScore } from "@/services/score-sources/types";

export type { SourcedScore } from "@/services/score-sources/types";

/** A stored score. */
export type PlayerScoreRow = {
  _id: string;
  osuId: number;
  source: Source;
  score: OsuScore;
  fetchedAt: Date;
};

/** The most stored scores a profile reads. */
const MAX_STORED = 2000;

/**
 * @function fetchScores
 * @param userId {number} osu! user id
 * @param beforeCall {() => Promise<boolean>} the budget gate, asked before each list
 * @returns {Promise<SourcedScore[]>} every score once, pinned first
 */
export const fetchScores = async (
  userId: number,
  beforeCall: () => Promise<boolean>,
): Promise<SourcedScore[]> => {
  const client = getOsuClient();
  const [pinned, best, recent] = await Promise.all([
    client.getUserScores(userId, "pinned", {
      beforeCall,
      ruleset: "osu",
      limit: SCORE_LIMITS.pinned,
    }),
    client.getUserScores(userId, "best", { beforeCall, ruleset: "osu", limit: SCORE_LIMITS.best }),
    client.getUserScores(userId, "recent", {
      beforeCall,
      ruleset: "osu",
      limit: SCORE_LIMITS.recent,
      includeFails: true,
    }),
  ]);
  const seen = new Set<number>();
  const out: SourcedScore[] = [];
  const add = (scores: OsuScore[], source: Source) => {
    for (const score of scores) {
      if (seen.has(score.id)) continue;
      seen.add(score.id);
      out.push({ score, source });
    }
  };
  add(pinned, "pinned");
  add(best, "best");
  add(recent, "recent");
  return out;
};

/**
 * @function saveScores
 * @param osuId {number} the player
 * @param scores {readonly SourcedScore[]} scores just read
 * @param options {{ now: Date; keepSource: boolean }} keepSource leaves a stored score's list
 *        as it was (background sources never relabel a pinned or best score)
 * @returns {Promise<void>} upserted into player_scores
 */
export const saveScores = async (
  osuId: number,
  scores: readonly SourcedScore[],
  { now, keepSource }: { now: Date; keepSource: boolean },
): Promise<void> => {
  if (scores.length === 0) return;
  const db = await connectedDb();
  await db.collection<PlayerScoreRow>(PLAYER_SCORES_COLLECTION).bulkWrite(
    scores.map(({ score, source }) => ({
      updateOne: {
        filter: { _id: `${osuId}:${score.id}` },
        update: keepSource
          ? { $set: { osuId, score, fetchedAt: now }, $setOnInsert: { source } }
          : { $set: { osuId, score, source, fetchedAt: now } },
        upsert: true,
      },
    })),
    { ordered: false },
  );
};

/**
 * @function storedScores
 * @param osuId {number} the player
 * @returns {Promise<SourcedScore[]>} their stored scores, newest first
 */
export const storedScores = async (osuId: number): Promise<SourcedScore[]> => {
  const db = await connectedDb();
  const rows = await db
    .collection<PlayerScoreRow>(PLAYER_SCORES_COLLECTION)
    .find({ osuId }, { maxTimeMS: QUERY_TIME_MS })
    .sort({ "score.endedAt": -1 })
    .limit(MAX_STORED)
    .toArray();
  return rows.map((row) => ({ score: row.score, source: row.source }));
};

/**
 * @function mergeScores
 * @param first {readonly SourcedScore[]} scores that win (just read)
 * @param rest {readonly SourcedScore[]} stored scores
 * @returns {SourcedScore[]} each score id once, first list first
 */
export const mergeScores = (
  first: readonly SourcedScore[],
  rest: readonly SourcedScore[],
): SourcedScore[] => {
  const seen = new Set(first.map((s) => s.score.id));
  return [...first, ...rest.filter((s) => !seen.has(s.score.id))];
};
