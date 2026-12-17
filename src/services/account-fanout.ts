/**
 * @file src/services/account-fanout.ts
 * @desc The hub's account fan-out (export and delete by identity user id): the osu! id read from the identity user, then the player's notes exported or deleted.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { ObjectId } from "mongodb";
import { connectDb, getIdentityDb } from "@/lib/db";
import { deleteTrainData } from "@/services/account";
import { getAdjustments } from "@/services/adjustments";

const NO_OSU_ID = 0;

const osuIdOf = async (userId: string): Promise<number> => {
  if (!ObjectId.isValid(userId)) return NO_OSU_ID;
  const user = await getIdentityDb()
    .collection("user")
    .findOne({ _id: new ObjectId(userId) }, { projection: { osuId: 1 } });
  return typeof user?.osuId === "number" ? user.osuId : NO_OSU_ID;
};

/**
 * @function exportAccountData
 * @param userId {string} an identity user id
 * @returns {Promise<object>} everything train keeps for them: their notes
 */
export const exportAccountData = async (userId: string): Promise<object> => {
  await connectDb();
  const osuId = await osuIdOf(userId);
  return { adjustments: osuId === NO_OSU_ID ? {} : await getAdjustments(osuId) };
};

/**
 * @function deleteAccountData
 * @param userId {string} an identity user id
 * @returns {Promise<void>} once their train data is deleted
 */
export const deleteAccountData = async (userId: string): Promise<void> => {
  await connectDb();
  const osuId = await osuIdOf(userId);
  if (osuId !== NO_OSU_ID) await deleteTrainData({ osuId });
};
