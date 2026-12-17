/**
 * @file src/services/profile.ts
 * @desc A player's skill profile, end to end: the osu! user, their pinned, best and recent
 *       scores, each map's difficulty after mods (cached), the samples, their notes, then
 *       @haruhimemoe/analysis's buildProfile. Answers a status instead of throwing, so a page
 *       can say why there is no profile.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { type Adjustments, buildProfile, type Profile, type Sample } from "@haruhimemoe/analysis";
import { OsuApiError, type OsuUser } from "@haruhimemoe/osu";
import { getOsuClient, osuBudget } from "@/lib/osu";
import { getAdjustments } from "@/services/adjustments";
import { getDemands } from "@/services/demands";
import { fetchScores } from "@/services/scores";
import { demandKey, toSample } from "@/utils/samples";

/** A profile, or why there isn't one. */
export type PlayerProfile =
  | { status: "ok"; user: OsuUser; profile: Profile; adjustments: Adjustments; pending: number }
  | { status: "no-user" }
  | { status: "no-scores"; user: OsuUser; pending: number }
  | { status: "busy" };

/**
 * @function getPlayerProfile
 * @param who {number | string} an osu! id or username
 * @param subject {string} the caller's rate-limit subject (an IP subject)
 * @param now {Date} the time ratings age from
 * @returns {Promise<PlayerProfile>} the profile; "busy" when the osu! budget ran out
 */
export const getPlayerProfile = async (
  who: number | string,
  subject: string,
  now: Date,
): Promise<PlayerProfile> => {
  const beforeCall = osuBudget.gate(subject);
  try {
    const user = await getOsuClient().getUser(who, { beforeCall, ruleset: "osu" });
    if (!user) return { status: "no-user" };
    const scores = await fetchScores(user.osuId, beforeCall);
    const keyed = scores.map((s) => ({ ...s, key: demandKey(s.score.beatmapId, s.score.mods) }));
    const { found, pending } = await getDemands(
      keyed.map((s) => ({
        key: s.key,
        beatmapId: s.score.beatmapId,
        mods: s.score.mods,
        checksum: s.score.beatmap?.checksum ?? null,
      })),
    );
    const samples = keyed.flatMap((s): Sample[] => {
      const row = found.get(s.key);
      const maxCombo = s.score.beatmap?.maxCombo ?? row?.maxCombo ?? 0;
      const sample = row ? toSample(s.score, s.source, row.map, maxCombo) : null;
      return sample ? [sample] : [];
    });
    const adjustments = await getAdjustments(user.osuId);
    const built = buildProfile(samples, { now, adjustments });
    if (!built.ok) return { status: "no-scores", user, pending };
    return { status: "ok", user, profile: built.value, adjustments, pending };
  } catch (error) {
    if (error instanceof OsuApiError && error.code === "budget") return { status: "busy" };
    throw error;
  }
};
