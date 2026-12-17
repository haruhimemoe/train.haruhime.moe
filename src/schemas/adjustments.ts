/**
 * @file src/schemas/adjustments.ts
 * @desc PUT /api/adjustments: a player's notes, strict, with limits @haruhimemoe/analysis leaves to apps (how many ranges, real dates, from before to) checked here.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { BUCKETS, CLAIMS, SKILLS } from "@haruhimemoe/analysis";
import { z } from "zod";

/** At most this many off-day ranges. */
export const MAX_RANGES = 50;

const instant = z.iso.datetime({ offset: true });

/** One off-day range: from and to are ISO times, from not after to. */
export const rangeBodySchema = z
  .strictObject({
    from: instant,
    to: instant,
    reason: z.string().trim().max(200).optional(),
  })
  .refine((r) => Date.parse(r.from) <= Date.parse(r.to), {
    message: "A range must start before it ends.",
    path: ["to"],
  });

/** The whole body. */
export const adjustmentsBodySchema = z.strictObject({
  excludeRanges: z.array(rangeBodySchema).max(MAX_RANGES).optional(),
  excludeScores: z.array(z.number().int().positive()).max(500).optional(),
  ignoreChokes: z.array(z.enum(BUCKETS)).max(BUCKETS.length).optional(),
  claims: z.partialRecord(z.enum(SKILLS), z.enum(CLAIMS)).optional(),
});

/** A checked body. */
export type AdjustmentsBody = z.infer<typeof adjustmentsBodySchema>;
