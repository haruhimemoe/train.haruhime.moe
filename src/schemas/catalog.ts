/**
 * @file src/schemas/catalog.ts
 * @desc POST /api/internal/catalog: which status to walk and how many search pages to spend.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { z } from "zod";
import { DEFAULT_CATALOG_CALLS, MAX_CATALOG_CALLS } from "@/constants/catalog";
import { SEARCH_STATUSES } from "@/constants/osu";

/** The body: an optional status (default: the next one due) and search calls (20, at most 40). */
export const catalogBodySchema = z.strictObject({
  status: z.enum(SEARCH_STATUSES).optional(),
  maxCalls: z.number().int().min(1).max(MAX_CATALOG_CALLS).default(DEFAULT_CATALOG_CALLS),
});

/** A parsed body. */
export type CatalogBody = z.infer<typeof catalogBodySchema>;
