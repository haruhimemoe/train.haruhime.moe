/**
 * @file src/utils/period-goals.ts
 * @desc A period's goals read off index snapshots: each goal's index at the start and now, and
 *       the change. A goal is a skill ("aim") or a sub-skill ("aim.jumps").
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { SkillIndex } from "@haruhimemoe/analysis";

/** The index values a snapshot keeps: skills, and sub-skills by id. */
export type IndexValues = { index: SkillIndex; subIndex: Record<string, number | null> };

/** One goal's change. */
export type GoalDelta = {
  goal: string;
  start: number | null;
  now: number | null;
  delta: number | null;
};

/**
 * @function goalValue
 * @param values {IndexValues | null} a snapshot
 * @param goal {string} a skill or sub-skill id
 * @returns {number | null} its index then, or null when it had none
 */
export const goalValue = (values: IndexValues | null, goal: string): number | null => {
  if (!values) return null;
  if (goal.includes(".")) return values.subIndex[goal] ?? null;
  return values.index.skills[goal as keyof SkillIndex["skills"]]?.index ?? null;
};

/**
 * @function goalDeltas
 * @param goals {readonly string[]} the period's goals
 * @param start {IndexValues | null} the index when the period began
 * @param now {IndexValues | null} the latest index
 * @returns {GoalDelta[]} each goal's start, now and change (rounded), null where unknown
 */
export const goalDeltas = (
  goals: readonly string[],
  start: IndexValues | null,
  now: IndexValues | null,
): GoalDelta[] =>
  goals.map((goal) => {
    const a = goalValue(start, goal);
    const b = goalValue(now, goal);
    return {
      goal,
      start: a === null ? null : Math.round(a),
      now: b === null ? null : Math.round(b),
      delta: a === null || b === null ? null : Math.round(b) - Math.round(a),
    };
  });

/**
 * @function goalMessageKey
 * @param goal {string} a skill, a sub-skill id or "other"
 * @returns {string} its label's key under train.periods ("skill.aim", "sub.aim.jumps", "other")
 */
export const goalMessageKey = (goal: string): string =>
  goal === "other" ? "other" : goal.includes(".") ? `sub.${goal}` : `skill.${goal}`;
