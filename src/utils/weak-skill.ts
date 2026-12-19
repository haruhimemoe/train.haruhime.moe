/**
 * @file src/utils/weak-skill.ts
 * @desc The "maps for your weak skill" pick on /me: the skill with the lowest index the profile is
 *       sure enough about, the star window to look in, and which catalog maps fit as practice.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  fitMap,
  type MapDemand,
  type MapFit,
  type MapShape,
  type Profile,
  profileIndex,
  type Skill,
  weakestSkill,
} from "@haruhimemoe/analysis";
import {
  CATALOG_MODS,
  type CatalogMods,
  WEAK_SKILL_MIN_CONFIDENCE,
  WEAK_SKILL_STAR_WINDOW,
} from "@/constants/catalog";

/**
 * @function weakSkill
 * @param profile {Profile} the player
 * @returns {Skill | null} the skill with the lowest index (at the player's usual stars) and
 *          enough confidence; null when none qualifies or the player has no usual stars
 */
export const weakSkill = (profile: Profile): Skill | null => {
  const index = profileIndex(profile);
  return index ? weakestSkill(index, WEAK_SKILL_MIN_CONFIDENCE) : null;
};

/** Where to look: the mods bucket and its star range. */
export type StarWindow = { bucket: CatalogMods; min: number; max: number };

/**
 * @function starWindow
 * @param profile {Profile} the player
 * @returns {StarWindow | null} NM's usual stars +/- the window, or the most played of HD, HR
 *          and DT when there's no NM; null without any of them
 */
export const starWindow = (profile: Profile): StarWindow | null => {
  const played = CATALOG_MODS.flatMap((bucket) => {
    const read = profile.buckets[bucket];
    return read && read.stars > 0 ? [{ bucket, read }] : [];
  });
  const chosen =
    played.find((p) => p.bucket === "NM") ?? played.sort((a, b) => b.read.count - a.read.count)[0];
  if (!chosen) return null;
  return {
    bucket: chosen.bucket,
    min: Math.max(0, chosen.read.stars - WEAK_SKILL_STAR_WINDOW),
    max: chosen.read.stars + WEAK_SKILL_STAR_WINDOW,
  };
};

/** A catalog map to fit. */
export type Candidate = { key: string; map: MapDemand; mods: string[]; shape?: MapShape };

/**
 * @function practiceFits
 * @param profile {Profile} the player
 * @param candidates {readonly Candidate[]} catalog maps in the order to show them
 * @param limit {number} the most to keep
 * @returns {MapFit[]} the playable and stretch fits, in candidate order
 */
export const practiceFits = (
  profile: Profile,
  candidates: readonly Candidate[],
  limit: number,
): MapFit[] =>
  candidates
    .map((c) =>
      fitMap(profile, {
        key: c.key,
        map: c.map,
        mods: c.mods,
        ...(c.shape ? { shape: c.shape } : {}),
      }),
    )
    .filter((fit) => fit.verdict === "playable" || fit.verdict === "stretch")
    .slice(0, limit);
