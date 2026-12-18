/**
 * @file src/utils/practice.ts
 * @desc A pool map's practice from the player's scores on it: the best score set since the pool
 *       was imported (highest score, then accuracy) and how many such scores osu! gave back.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** The bits of a score practice reads. */
export type PracticeScore = {
  totalScore: number;
  accuracy: number;
  mods: readonly { acronym: string }[];
  endedAt: string;
};

/** A map's best practice score. */
export type PracticeBest = { score: number; accuracy: number; mods: string[]; playedAt: string };

/** A map's practice since import. */
export type Practice = { best: PracticeBest | null; attempts: number };

/**
 * @function practiceSince
 * @param scores {readonly PracticeScore[]} the player's scores on the map
 * @param since {Date} when the pool was imported (earlier scores don't count)
 * @returns {Practice} the best counted score (null when none) and how many counted
 */
export const practiceSince = (scores: readonly PracticeScore[], since: Date): Practice => {
  const counted = scores.filter((s) => {
    const at = Date.parse(s.endedAt);
    return Number.isFinite(at) && at >= since.getTime();
  });
  let best: PracticeBest | null = null;
  for (const s of counted) {
    const better =
      !best ||
      s.totalScore > best.score ||
      (s.totalScore === best.score && s.accuracy > best.accuracy);
    if (better) {
      best = {
        score: s.totalScore,
        accuracy: s.accuracy,
        mods: s.mods.map((m) => m.acronym),
        playedAt: s.endedAt,
      };
    }
  }
  return { best, attempts: counted.length };
};
