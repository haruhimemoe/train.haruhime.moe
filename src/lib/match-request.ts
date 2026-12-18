/**
 * @file src/lib/match-request.ts
 * @desc A match for a server page: the visitor's IP subject from the request headers (their share of the osu! budget), then loadMatch.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { clientIp, rateLimitSubject } from "@haruhimemoe/next-kit/server";
import { headers } from "next/headers";
import { loadMatch, type MatchResult } from "@/services/matches";

/**
 * @function loadMatchForPage
 * @param matchId {number} the osu! match id
 * @returns {Promise<MatchResult>} the match, "not-found" or "busy"
 */
export const loadMatchForPage = async (matchId: number): Promise<MatchResult> => {
  const subject = `ip:${rateLimitSubject(clientIp(await headers()))}`;
  return loadMatch(matchId, subject, new Date());
};
