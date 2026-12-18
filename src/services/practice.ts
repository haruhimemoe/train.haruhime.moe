/**
 * @file src/services/practice.ts
 * @desc Practice on a saved pool: per map the player's best score since import and how many
 *       scores osu! holds for them there. A refresh asks osu! (getBeatmapUserScores, through the
 *       budget gate) for each map not checked in the last PRACTICE_RECHECK_MS, and stops when the
 *       gate says no: what was checked is kept and the answer says it's partial.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { OsuApiError } from "@haruhimemoe/osu";
import { POOL_PRACTICE_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { PRACTICE_RECHECK_MS } from "@/constants/training";
import { connectedDb } from "@/lib/db";
import { getOsuClient } from "@/lib/osu";
import type { SavedPool } from "@/services/training-pools";
import { type Practice, practiceSince } from "@/utils/practice";

/** A map's stored practice. */
export type PracticeRow = Practice & {
  _id: string;
  poolId: string;
  ownerId: number;
  beatmapId: number;
  checkedAt: Date;
};

/** What a refresh did. */
export type RefreshResult = { checked: number; fresh: number; partial: boolean };

const rows = async () => (await connectedDb()).collection<PracticeRow>(POOL_PRACTICE_COLLECTION);

/**
 * @function getPractice
 * @param poolId {string} the saved pool
 * @returns {Promise<Map<number, PracticeRow>>} its practice by beatmap id
 */
export const getPractice = async (poolId: string): Promise<Map<number, PracticeRow>> => {
  const found = await (await rows()).find({ poolId }, { maxTimeMS: QUERY_TIME_MS }).toArray();
  return new Map(found.map((r) => [r.beatmapId, r]));
};

/**
 * @function refreshPractice
 * @param pool {SavedPool} the owner's pool
 * @param beforeCall {() => Promise<boolean>} the budget gate, asked before each map
 * @param now {Date} the check time
 * @returns {Promise<RefreshResult>} maps checked now, maps skipped as checked recently, and
 *          whether the budget ran out first
 */
export const refreshPractice = async (
  pool: SavedPool,
  beforeCall: () => Promise<boolean>,
  now: Date,
): Promise<RefreshResult> => {
  const store = await rows();
  const known = await getPractice(pool._id);
  const ids = [...new Set(pool.maps.map((m) => m.beatmapId))];
  const due = ids.filter((id) => {
    const at = known.get(id)?.checkedAt.getTime();
    return at === undefined || now.getTime() - at >= PRACTICE_RECHECK_MS;
  });
  const result: RefreshResult = { checked: 0, fresh: ids.length - due.length, partial: false };
  for (const beatmapId of due) {
    try {
      const scores = await getOsuClient().getBeatmapUserScores(beatmapId, pool.ownerId, {
        beforeCall,
        ruleset: "osu",
      });
      const row: PracticeRow = {
        _id: `${pool._id}:${beatmapId}`,
        poolId: pool._id,
        ownerId: pool.ownerId,
        beatmapId,
        ...practiceSince(scores, pool.importedAt),
        checkedAt: now,
      };
      await store.replaceOne({ _id: row._id }, row, { upsert: true });
      result.checked += 1;
    } catch (error) {
      if (error instanceof OsuApiError && error.code === "budget") {
        result.partial = true;
        break;
      }
      console.error(`[practice] ${pool._id}:${beatmapId}`, error);
    }
  }
  return result;
};
