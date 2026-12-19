/**
 * @file src/schemas/periods.ts
 * @desc Bodies for the period routes: a period (name, dates, optional saved pool or tournament,
 *       1 to 6 goals) and a session (date, minutes, focus, maps, notes, how it felt). Strict.
 *       Whether a session date falls inside its period is checked by the route.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { SKILLS, SUB_SKILL_IDS } from "@haruhimemoe/analysis";
import { z } from "zod";
import {
  MAX_GOALS,
  MAX_PERIOD_DAYS,
  MAX_SESSION_MAPS,
  MAX_SESSION_MINUTES,
  MAX_SESSION_NOTES,
} from "@/constants/periods";
import { daysBetween, isDay } from "@/utils/streaks";

/** A calendar day, YYYY-MM-DD, that exists. */
export const daySchema = z.string().refine(isDay, { message: "Use a real date (YYYY-MM-DD)." });

/** A skill or a sub-skill id. */
export const goalSchema = z.enum([...SKILLS, ...SUB_SKILL_IDS] as [string, ...string[]]);

const goals = z
  .array(goalSchema)
  .min(1)
  .max(MAX_GOALS)
  .refine((list) => new Set(list).size === list.length, { message: "Each goal once." });

const fields = {
  name: z.string().trim().min(1).max(80),
  start: daySchema,
  end: daySchema,
  poolId: z
    .string()
    .regex(/^[\w-]{1,32}$/)
    .nullable()
    .optional(),
  tournament: z.string().trim().min(1).max(80).nullable().optional(),
  goals,
};

/**
 * @function datesFit
 * @param start {string} the first day
 * @param end {string} the last day
 * @returns {boolean} true when end is on or after start and at most MAX_PERIOD_DAYS later
 */
export const datesFit = (start: string, end: string): boolean => {
  const days = daysBetween(start, end);
  return days >= 0 && days <= MAX_PERIOD_DAYS;
};

/** A new period. */
export const periodBodySchema = z.strictObject(fields).refine((p) => datesFit(p.start, p.end), {
  message: "End on or after the start, at most a year later.",
  path: ["end"],
});

/** A change to a period: any of its fields (dates are checked against the stored ones). */
export const periodPatchSchema = z
  .strictObject(fields)
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: "Nothing to change." });

/** What a session worked on: a skill, a sub-skill, or something else. */
export const focusSchema = z.enum([...SKILLS, ...SUB_SKILL_IDS, "other"] as [string, ...string[]]);

const sessionFields = {
  date: daySchema,
  minutes: z.number().int().min(1).max(MAX_SESSION_MINUTES),
  focus: focusSchema,
  maps: z.array(z.number().int().positive()).max(MAX_SESSION_MAPS),
  notes: z.string().trim().max(MAX_SESSION_NOTES),
  feel: z.number().int().min(1).max(5).nullable().optional(),
};

/** A new session. */
export const sessionBodySchema = z.strictObject(sessionFields);

/** A change to a session. */
export const sessionPatchSchema = z
  .strictObject(sessionFields)
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: "Nothing to change." });

/** A checked new period. */
export type PeriodBody = z.infer<typeof periodBodySchema>;

/** A checked period change. */
export type PeriodPatch = z.infer<typeof periodPatchSchema>;

/** A checked new session. */
export type SessionBody = z.infer<typeof sessionBodySchema>;

/** A checked session change. */
export type SessionPatch = z.infer<typeof sessionPatchSchema>;
