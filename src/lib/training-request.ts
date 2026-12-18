/**
 * @file src/lib/training-request.ts
 * @desc The osu! budget gate for a training page: the visitor's IP subject from the request
 *       headers, so a pool's getBeatmaps calls count against the same 20 a minute as profiles.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { clientIp, rateLimitSubject } from "@haruhimemoe/next-kit/server";
import { headers } from "next/headers";
import { osuBudget } from "@/lib/osu";

/**
 * @function requestGate
 * @returns {Promise<() => Promise<boolean>>} osuBudget's gate for this visitor
 */
export const requestGate = async (): Promise<() => Promise<boolean>> =>
  osuBudget.gate(`ip:${rateLimitSubject(clientIp(await headers()))}`);
