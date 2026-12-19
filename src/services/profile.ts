/**
 * @file src/services/profile.ts
 * @desc A player's skill profile, end to end: the osu! user, their pinned, best and recent
 *       scores, each map's difficulty after mods (cached), the samples, their notes, then
 *       @haruhimemoe/analysis's buildProfile. Answers a status instead of throwing, so a page
 *       can say why there is no profile. getProfileWithSamples also hands back the samples and
 *       each score's map names, the skill index, sub-skills and the read status, so insights,
 *       scout, training, teams and the profile slots share one score fetch. Scores read now
 *       are stored and merged with every stored one (the background read adds more), at most
 *       INLINE_NEW_MAPS new maps are rated per view, and the read job is noted.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import {
  type Adjustments,
  buildProfile,
  buildSubSkills,
  type Profile,
  profileIndex,
  type Sample,
  type SkillIndex,
  type SubSkill,
  type SubSkillRead,
} from "@haruhimemoe/analysis";
import { OsuApiError, type OsuUser } from "@haruhimemoe/osu";
import { INLINE_NEW_MAPS } from "@/constants/sources";
import { getOsuClient, osuBudget } from "@/lib/osu";
import { getAdjustments } from "@/services/adjustments";
import { getDemands } from "@/services/demands";
import type { ReadStatus } from "@/services/read-status";
import { findReadJob, noteRead, wantsOf } from "@/services/read-view";
import {
  fetchScores,
  mergeScores,
  type SourcedScore,
  saveScores,
  storedScores,
} from "@/services/scores";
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

/** A profile with the samples it was built from, each sample's map names, the skill index
 * (null without usual stars), sub-skills (null when no sample has a map shape) and the read
 * status. "no-scores" carries the read status too, for a read still in progress. */
export type ProfileWithSamples =
  | (Extract<PlayerProfile, { status: "ok" }> & {
      samples: Sample[];
      scores: ScoreMeta[];
      index: SkillIndex | null;
      subSkills: Record<SubSkill, SubSkillRead> | null;
      read: ReadStatus;
    })
  | (Extract<PlayerProfile, { status: "no-scores" }> & { read: ReadStatus })
  | Exclude<PlayerProfile, { status: "ok" | "no-scores" }>;

/**
 * @function getPlayerProfile
 * @param who {number | string} an osu! id or username
 * @param subject {string | null} the caller's rate-limit subject; null reads only what is stored
 * @param now {Date} the time ratings age from
 * @returns {Promise<PlayerProfile>} getProfileWithSamples without the samples
 */
export const getPlayerProfile = async (
  who: number | string,
  subject: string | null,
  now: Date,
): Promise<PlayerProfile> => {
  const result = await getProfileWithSamples(who, subject, now);
  if (result.status !== "ok") return result;
  const {
    samples: _samples,
    scores: _scores,
    index: _index,
    subSkills: _subSkills,
    read: _read,
    ...rest
  } = result;
  return rest;
};

/**
 * @function getProfileWithSamples
 * @param who {number | string} an osu! id or username
 * @param subject {string | null} the caller's rate-limit subject (an IP subject); null reads
 *        only what is stored (the caller is over its lookup limit)
 * @param now {Date} the time ratings age from
 * @returns {Promise<ProfileWithSamples>} the profile with its samples and their map names,
 *          built from the scores read now plus every stored one. When osu!'s budget is spent
 *          it is built from stored scores; "busy" only when nothing about the player is stored
 */
export const getProfileWithSamples = async (
  who: number | string,
  subject: string | null,
  now: Date,
): Promise<ProfileWithSamples> => {
  let user: OsuUser | null = null;
  let fresh: SourcedScore[] = [];
  try {
    if (subject === null) throw new OsuApiError("budget", "over the lookup limit");
    const beforeCall = osuBudget.gate(subject);
    user = await getOsuClient().getUser(who, { beforeCall, ruleset: "osu" });
    if (!user) return { status: "no-user" };
    fresh = await fetchScores(user.osuId, beforeCall);
  } catch (error) {
    if (!(error instanceof OsuApiError && error.code === "budget")) throw error;
    user ??= (await findReadJob(who))?.user ?? null;
    if (!user) return { status: "busy" };
  }
  await saveScores(user.osuId, fresh, { now, keepSource: false });
  const all = mergeScores(fresh, await storedScores(user.osuId));
  const wants = wantsOf(all);
  const { found, pending } = await getDemands(wants, INLINE_NEW_MAPS);
  const keyed = all.map((s) => ({ ...s, key: demandKey(s.score.beatmapId, s.score.mods) }));
  const samples = keyed.flatMap((s): Sample[] => {
    const row = found.get(s.key);
    const maxCombo = s.score.beatmap?.maxCombo ?? row?.maxCombo ?? 0;
    const sample = row ? toSample(s.score, s.source, row.map, maxCombo) : null;
    return sample ? [row?.shape ? { ...sample, shape: row.shape } : sample] : [];
  });
  const read = await noteRead(
    user,
    { scores: all.length, mapsRated: found.size, mapsTotal: wants.length },
    now,
  );
  const adjustments = await getAdjustments(user.osuId);
  const built = buildProfile(samples, { now, adjustments });
  if (!built.ok) return { status: "no-scores", user, pending, read };
  const index = profileIndex(built.value);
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
    index,
    subSkills: samples.some((x) => x.shape)
      ? buildSubSkills(samples, index?.stars ?? null, { now })
      : null,
    read,
  };
};
