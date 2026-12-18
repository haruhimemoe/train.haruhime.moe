/**
 * @file src/schemas/training.ts
 * @desc Bodies for the training routes: saving a pool (a pasted text or a pools.haruhime.moe
 *       link, which the server reads itself) and the pools.haruhime.moe answer we read slots from.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { z } from "zod";
import { MAX_POOL_NAME, MAX_POOL_TEXT } from "@/constants/training";

/** POST /api/training/pools: a name and either the pasted text or a pools.haruhime.moe link or id. */
export const savePoolBodySchema = z.strictObject({
  name: z.string().trim().max(MAX_POOL_NAME).optional(),
  pool: z.string().trim().min(1).max(MAX_POOL_TEXT),
});

/** A save body. */
export type SavePoolBody = z.infer<typeof savePoolBodySchema>;

/** GET https://pools.haruhime.moe/api/pools/<id>, only what training reads. */
export const poolsAnswerSchema = z.object({
  pool: z.object({
    id: z.string(),
    name: z.string(),
    slots: z
      .array(
        z.object({
          mod: z.string().nullable(),
          index: z.number().int(),
          beatmapId: z.number().int().positive(),
        }),
      )
      .max(200),
  }),
});
