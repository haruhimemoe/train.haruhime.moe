/**
 * @file src/utils/skill-ids.ts
 * @desc Stored data keyed by analysis 0.2's skill ids (speed, stamina, accuracy and their
 *       sub-skills) and 0.3's dropped sub-skills (deathstreams, small CS) read under 0.4's: renamed ids map to their new home, ids with none are
 *       dropped. Used on every Mongo read of goals, session focus, claims and index snapshots,
 *       and on catalog classes and links (?skill=, ?sub=) until rows are rated again.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Mon Dec 21, 2026
 */

import {
  type Adjustments,
  MAP_CATEGORIES,
  type MapCategory,
  SKILLS,
  type Skill,
  type SkillIndex,
  SUB_SKILL_IDS,
} from "@haruhimemoe/analysis";

/** Old goal and focus ids to their 0.3 id. A skill that became a sub-skill maps to it. */
const RENAMED: Readonly<Record<string, string>> = {
  speed: "tapping",
  stamina: "tapping.stamina",
  accuracy: "precision.highOd",
  "speed.bursts": "tapping.bursts",
  "speed.streams": "tapping.streams",
  "speed.deathstreams": "tapping.stamina",
  "tapping.deathstreams": "tapping.stamina",
  "precision.smallCs": "precision",
  "stamina.sustained": "tapping.stamina",
  "accuracy.od": "precision.highOd",
  "accuracy.rhythm": "tech.rhythmChanges",
  "precision.sharpAngles": "aim.sharpAngles",
};

/** Old skill ids that still name a skill (claims and skill index rows). */
const RENAMED_SKILLS: Readonly<Record<string, Skill>> = { speed: "tapping" };

const KNOWN = new Set<string>([...SKILLS, ...SUB_SKILL_IDS]);

/**
 * @function currentId
 * @param id {string} a stored skill, sub-skill or focus id
 * @param extra {readonly string[]} other ids to keep as they are ("other" for focus)
 * @returns {string | null} the id under the current skills; null when it has no home
 */
export const currentId = (id: string, extra: readonly string[] = []): string | null => {
  if (KNOWN.has(id) || extra.includes(id)) return id;
  return RENAMED[id] ?? null;
};

/**
 * @function currentGoals
 * @param goals {readonly string[]} stored goal ids
 * @returns {string[]} current ids, old ones mapped, unknown dropped, each once
 */
export const currentGoals = (goals: readonly string[]): string[] => [
  ...new Set(goals.flatMap((g) => currentId(g) ?? [])),
];

/**
 * @function currentClaims
 * @param claims {Record<string, unknown>} stored claims by skill id
 * @returns {Record<string, unknown>} claims by current skill (speed becomes tapping; skills with
 *          no current one are dropped)
 */
export const currentClaims = (claims: Record<string, unknown>): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const [skill, claim] of Object.entries(claims)) {
    const next = (SKILLS as readonly string[]).includes(skill) ? skill : RENAMED_SKILLS[skill];
    if (next && !(next in out && next !== skill)) out[next] = claim;
  }
  return out;
};

/**
 * @function currentAdjustments
 * @param raw {unknown} a stored adjustments document
 * @returns {unknown} the same with its claims under current skill ids, ready to parse
 */
export const currentAdjustments = (raw: unknown): unknown => {
  if (typeof raw !== "object" || raw === null) return raw;
  const doc = raw as Adjustments & { claims?: Record<string, unknown> };
  return doc.claims ? { ...doc, claims: currentClaims(doc.claims) } : doc;
};

/** The index values a snapshot keeps. */
type Values = { index: SkillIndex; subIndex: Record<string, number | null> };

/**
 * @function currentIndexValues
 * @param values {Values | null} a stored snapshot or period start
 * @returns {Values | null} with skills and sub-skills under current ids; reads with no home are
 *          dropped and current skills it lacks are null
 */
export const currentIndexValues = (values: Values | null): Values | null => {
  if (!values) return null;
  const stored = (values.index?.skills ?? {}) as Record<string, SkillIndex["skills"][Skill]>;
  const skills = {} as SkillIndex["skills"];
  for (const skill of SKILLS) {
    const old = Object.keys(RENAMED_SKILLS).find((k) => RENAMED_SKILLS[k] === skill);
    skills[skill] = stored[skill] ?? (old ? stored[old] : undefined) ?? null;
  }
  const subIndex: Record<string, number | null> = {};
  for (const [id, value] of Object.entries(values.subIndex ?? {})) {
    const next = currentId(id);
    if (next?.includes(".") && !(next in subIndex && next !== id)) subIndex[next] = value;
  }
  return { index: { ...values.index, skills }, subIndex };
};

/** Old catalog classes to the class that took their maps (rows waiting to be rated again). */
const OLD_CATEGORIES: Readonly<Record<string, MapCategory>> = {
  speed: "tapping",
  stamina: "tapping",
  accuracy: "precision",
};

/**
 * @function currentCategory
 * @param value {string | null | undefined} a stored or linked map class
 * @returns {MapCategory | null} the current class; null when it has none
 */
export const currentCategory = (value: string | null | undefined): MapCategory | null => {
  if (!value) return null;
  if ((MAP_CATEGORIES as readonly string[]).includes(value)) return value as MapCategory;
  return OLD_CATEGORIES[value] ?? null;
};

/**
 * @function categoryAliases
 * @param category {MapCategory} a current class
 * @returns {string[]} it and the old classes that map to it, to match rows not rated again yet
 */
export const categoryAliases = (category: MapCategory): string[] => [
  category,
  ...Object.keys(OLD_CATEGORIES).filter((old) => OLD_CATEGORIES[old] === category),
];
