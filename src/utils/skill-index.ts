/**
 * @file src/utils/skill-index.ts
 * @desc Skill index data for the radar and its table: one axis per skill or sub-skill, the
 *       aria summary of a series, the skills grouped by tier, and whether short maps were left
 *       out of tapping stamina.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  countsForStamina,
  parentOf,
  type Sample,
  SKILLS,
  type Skill,
  type SkillIndex,
  SUB_SKILL_IDS,
  type SubSkill,
  type SubSkillRead,
  TIERS,
  type Tier,
  tierOf,
} from "@haruhimemoe/analysis";

/** One tier and its skills, in SKILLS order. */
export type TierGroup = { tier: Tier; skills: Skill[] };

/**
 * @function skillsByTier
 * @returns {TierGroup[]} core (aim, tapping), reading, then tourney (alt, tech, precision)
 */
export const skillsByTier = (): TierGroup[] =>
  TIERS.map((tier) => ({ tier, skills: SKILLS.filter((skill) => tierOf(skill) === tier) }));

/** One axis of one player: its index (null when unread) and how sure, as a 0 to 1 confidence
 *  for skills or a score count for sub-skills. */
export type IndexAxis = {
  key: Skill | SubSkill;
  parent: Skill;
  index: number | null;
  confidence: number | null;
  samples: number | null;
};

/**
 * @function skillAxes
 * @param index {SkillIndex} a player's skill index
 * @returns {IndexAxis[]} the six skills in SKILLS order
 */
export const skillAxes = (index: SkillIndex): IndexAxis[] =>
  SKILLS.map((skill) => {
    const read = index.skills[skill];
    return {
      key: skill,
      parent: skill,
      index: read?.index ?? null,
      confidence: read?.confidence ?? null,
      samples: null,
    };
  });

/**
 * @function hasSubIndex
 * @param subs {Record<SubSkill, SubSkillRead> | null} the sub-skill reads
 * @returns {boolean} whether any sub-skill has an index
 */
export const hasSubIndex = (subs: Record<SubSkill, SubSkillRead> | null): boolean =>
  subs !== null && SUB_SKILL_IDS.some((id) => subs[id].index !== null);

/**
 * @function subSkillAxes
 * @param subs {Record<SubSkill, SubSkillRead>} the sub-skill reads
 * @returns {IndexAxis[]} every sub-skill, grouped by parent in SUB_SKILL_IDS order
 */
export const subSkillAxes = (subs: Record<SubSkill, SubSkillRead>): IndexAxis[] =>
  SUB_SKILL_IDS.map((id) => ({
    key: id,
    parent: parentOf(id),
    index: subs[id].index,
    confidence: null,
    samples: subs[id].samples,
  }));

/** How short maps touched stamina: some left out, all left out, or none. */
export type StaminaNote = "some" | "all" | null;

/**
 * @function staminaNote
 * @param samples {readonly Pick<Sample, "map">[]} the samples the profile was built from
 * @returns {StaminaNote} "all" when every map is under a minute, "some" when at least one is,
 *          null when none is (or there are no samples)
 */
export const staminaNote = (samples: readonly Pick<Sample, "map">[]): StaminaNote => {
  const short = samples.filter((s) => !countsForStamina(s.map)).length;
  if (short === 0) return null;
  return short === samples.length ? "all" : "some";
};

/**
 * @function indexSummary
 * @param axes {readonly { label: string; index: number | null }[]} labelled axes
 * @param gap {string} what to say for an axis without an index
 * @returns {string} "Aim 62, Tapping 48, Alt not enough plays", for an aria label
 */
export const indexSummary = (
  axes: readonly { label: string; index: number | null }[],
  gap: string,
): string => axes.map((a) => `${a.label} ${a.index ?? gap}`).join(", ");
