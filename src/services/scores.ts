/**
 * @file src/services/scores.ts
 * @desc A player's osu! standard scores for a profile: pinned (the ones they chose to show),
 *       best and recent with fails, each list from osu! under the request's budget gate. A
 *       score in more than one list keeps its first source (pinned, then best, then recent).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import type { Source } from "@haruhimemoe/analysis";
import type { OsuScore } from "@haruhimemoe/osu/shapes";
import { SCORE_LIMITS } from "@/constants/osu";
import { getOsuClient } from "@/lib/osu";

/** A score and the list it came from. */
export type SourcedScore = { score: OsuScore; source: Source };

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
