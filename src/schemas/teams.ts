/**
 * @file src/schemas/teams.ts
 * @desc Bodies for POST /api/teams and PATCH /api/teams/[id]: a name, ours or an opponent, and
 *       2 to 8 distinct osu! usernames.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { z } from "zod";
import { MAX_MEMBERS, MIN_MEMBERS } from "@/constants/teams";

/** An osu! username (letters, digits, space, - _ [ ]). */
const username = z
  .string()
  .trim()
  .min(2)
  .max(15)
  .regex(/^[A-Za-z0-9 _[\]-]+$/);

const members = z
  .array(username)
  .min(MIN_MEMBERS)
  .max(MAX_MEMBERS)
  .refine((list) => new Set(list.map((n) => n.toLowerCase())).size === list.length, {
    message: "Each player once.",
  });

/** A new team. */
export const teamBodySchema = z.strictObject({
  name: z.string().trim().min(1).max(60),
  kind: z.enum(["ours", "opponent"]),
  members,
});

/** A change to a team: any of its fields. */
export const teamPatchSchema = teamBodySchema
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: "Nothing to change." });

/** A checked new team. */
export type TeamBody = z.infer<typeof teamBodySchema>;

/** A checked change. */
export type TeamPatch = z.infer<typeof teamPatchSchema>;
