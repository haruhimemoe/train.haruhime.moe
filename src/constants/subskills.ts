/**
 * @file src/constants/subskills.ts
 * @desc Sub-skills shown as suggestions, not firm reads: players' map tags back them only
 *       loosely (skillset-lab). Kept local until analysis 0.4's isSuggestion is adopted.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Dec 21, 2026
 * @modified Mon Dec 21, 2026
 */

import type { SubSkill } from "@haruhimemoe/analysis";

/** Sub-skills shown muted, with a "suggestion" label. */
export const SUGGESTION_SUB_SKILLS: ReadonlySet<SubSkill> = new Set<SubSkill>([
  "aim.flow",
  "aim.sharpAngles",
  "alt.cutStreams",
]);

/** The label beside a suggestion sub-skill. */
export const SUGGESTION_LABEL = "suggestion";
