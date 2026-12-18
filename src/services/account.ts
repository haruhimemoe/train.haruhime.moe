/**
 * @file src/services/account.ts
 * @desc Deleting someone's train data: their notes, their saved pools, practice and teams, then their per-user rate-limit counters. The haruhime account itself lives in the hub's identity database, which train can't write: it's deleted on haruhime.moe/account. Map difficulty isn't anyone's data and stays.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { userSubject } from "@haruhimemoe/next-kit/server";
import { RATE_LIMITS } from "@/constants/api";
import { connectDb } from "@/lib/db";
import { limiter } from "@/lib/rate-limit";
import type { SessionUser } from "@/schemas/session-user";
import { deleteAdjustments } from "@/services/adjustments";
import { deleteOwned } from "@/services/owned";

/**
 * @function deleteTrainData
 * @param user {Pick<SessionUser, "osuId">} whose data
 * @returns {Promise<void>} once their notes, pools, practice, teams and adjustment-write counters are gone (the
 *          account-delete counter stays, so deleting again can't go round its limit)
 */
export const deleteTrainData = async (user: Pick<SessionUser, "osuId">): Promise<void> => {
  await connectDb();
  await deleteAdjustments(user.osuId);
  await deleteOwned(user.osuId);
  await limiter.deleteSubject([RATE_LIMITS.adjustmentWrites], userSubject(user));
};
