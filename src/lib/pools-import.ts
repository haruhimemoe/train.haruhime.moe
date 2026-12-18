/**
 * @file src/lib/pools-import.ts
 * @desc Reads a public pool from pools.haruhime.moe (GET /api/pools/<id>, anonymous, so private
 *       pools answer 404): 10 s timeout, size cap, zod. Answers null for anything but a readable pool.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { SERVER_USER_AGENT } from "@/constants/site";
import { MAX_POOLS_BYTES, POOLS_API_URL, POOLS_TIMEOUT_MS } from "@/constants/training";
import { poolsAnswerSchema } from "@/schemas/training";
import type { PoolsSlot } from "@/utils/pool-text";

/** A pool read from pools.haruhime.moe. */
export type PoolsPool = { id: string; name: string; slots: PoolsSlot[] };

/**
 * @function fetchPublicPool
 * @param id {string} the pool id (already checked by poolsIdOf)
 * @returns {Promise<PoolsPool | null>} the pool, or null when it's missing, private, too big or unreadable
 */
export const fetchPublicPool = async (id: string): Promise<PoolsPool | null> => {
  try {
    const response = await fetch(`${POOLS_API_URL}${encodeURIComponent(id)}`, {
      headers: { accept: "application/json", "user-agent": SERVER_USER_AGENT },
      signal: AbortSignal.timeout(POOLS_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const text = await response.text();
    if (text.length > MAX_POOLS_BYTES) return null;
    const parsed = poolsAnswerSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data.pool : null;
  } catch {
    return null;
  }
};
