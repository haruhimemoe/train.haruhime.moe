/**
 * @file src/services/profile.ts
 * @desc A player's skill profile, end to end: the osu! user, their pinned, best and recent
 *       scores, each map's difficulty after mods (cached), the samples, their notes, then
 *       @haruhimemoe/analysis's buildProfile. Answers a status instead of throwing, so a page
 *       can say why there is no profile. getProfileWithSamples also hands back the samples and
 *       each score's map names, so insights, scout, training and teams share one score fetch.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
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

/** What a score's row says about its map, for tables and mapper counts. */
export type ScoreMeta = {
  scoreId: number;
  beatmapId: number;
  setId: number | null;
  artist: string;
  title: string;
  version: string;
  mapper: string;
  stars: number;
};

/** A profile with the samples it was built from and each sample's map names. */
export type ProfileWithSamples =
  | (Extract<PlayerProfile, { status: "ok" }> & { samples: Sample[]; scores: ScoreMeta[] })
  | Exclude<PlayerProfile, { status: "ok" }>;

/**
 * @function getPlayerProfile
 * @param who {number | string} an osu! id or username
 * @param subject {string} the caller's rate-limit subject (an IP subject)
 * @param now {Date} the time ratings age from
 * @returns {Promise<PlayerProfile>} getProfileWithSamples without the samples
 */
export const getPlayerProfile = async (
  who: number | string,
  subject: string,
  now: Date,
): Promise<PlayerProfile> => {
  const result = await getProfileWithSamples(who, subject, now);
  if (result.status !== "ok") return result;
  const { samples: _samples, scores: _scores, ...rest } = result;
  return rest;
};

/**
 * @function getProfileWithSamples
 * @param who {number | string} an osu! id or username
 * @param subject {string} the caller's rate-limit subject (an IP subject)
 * @param now {Date} the time ratings age from
 * @returns {Promise<ProfileWithSamples>} the profile with its samples and their map names;
 *          "busy" when the osu! budget ran out
 */
export const getProfileWithSamples = async (
  who: number | string,
  subject: string,
  now: Date,
): Promise<ProfileWithSamples> => {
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
    const used = new Set(samples.map((x) => x.scoreId));
    const metas = keyed.flatMap((s): ScoreMeta[] =>
      used.has(s.score.id)
        ? [
            {
              scoreId: s.score.id,
              beatmapId: s.score.beatmapId,
              setId: s.score.beatmapset?.beatmapsetId ?? null,
              artist: s.score.beatmapset?.artist ?? "",
              title: s.score.beatmapset?.title ?? "",
              version: s.score.beatmap?.version ?? "",
              mapper: s.score.beatmapset?.creator ?? "",
              stars: found.get(s.key)?.map.stars ?? 0,
            },
          ]
        : [],
    );
    return {
      status: "ok",
      user,
      profile: built.value,
      adjustments,
      pending,
      samples,
      scores: metas,
    };
  } catch (error) {
    if (error instanceof OsuApiError && error.code === "budget") return { status: "busy" };
    throw error;
  }
};
