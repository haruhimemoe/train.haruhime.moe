/**
 * @file src/services/adjustments.ts
 * @desc A player's notes on their own scores (off days, farm chokes, self-ratings), one row per
 *       osu! id in adjustments. Rows are checked with @haruhimemoe/analysis's AdjustmentsSchema
 *       on the way in and on the way out, so a bad row reads as no notes.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { type Adjustments, AdjustmentsSchema } from "@haruhimemoe/analysis";
import { ADJUSTMENTS_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { connectedDb } from "@/lib/db";
import { currentAdjustments } from "@/utils/skill-ids";

type Row = { _id: number; adjustments: Adjustments; updatedAt: Date };

const collection = async () => (await connectedDb()).collection<Row>(ADJUSTMENTS_COLLECTION);

/**
 * @function getAdjustments
 * @param osuId {number} the player
 * @returns {Promise<Adjustments>} their notes; empty when there are none or the row is bad
 */
export const getAdjustments = async (osuId: number): Promise<Adjustments> => {
  const row = await (await collection()).findOne({ _id: osuId }, { maxTimeMS: QUERY_TIME_MS });
  const parsed = AdjustmentsSchema.safeParse(currentAdjustments(row?.adjustments ?? {}));
  return parsed.success ? parsed.data : {};
};

/**
 * @function saveAdjustments
 * @param osuId {number} the player
 * @param adjustments {Adjustments} their notes, already checked
 * @returns {Promise<void>} once saved (replacing any before)
 */
export const saveAdjustments = async (osuId: number, adjustments: Adjustments): Promise<void> => {
  await (await collection()).replaceOne(
    { _id: osuId },
    { adjustments, updatedAt: new Date() },
    { upsert: true },
  );
};

/**
 * @function deleteAdjustments
 * @param osuId {number} the player
 * @returns {Promise<number>} how many rows were deleted (0 or 1)
 */
export const deleteAdjustments = async (osuId: number): Promise<number> =>
  (await (await collection()).deleteOne({ _id: osuId })).deletedCount;
