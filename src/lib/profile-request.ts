/**
 * @file src/lib/profile-request.ts
 * @desc A profile for a server page: the visitor's IP subject from the request headers, one profileLookups hit per page view (over the limit reads as busy), then getPlayerProfile.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { clientIp, rateLimitSubject } from "@haruhimemoe/next-kit/server";
import { headers } from "next/headers";
import { RATE_LIMITS } from "@/constants/api";
import { limiter } from "@/lib/rate-limit";
import { getPlayerProfile, type PlayerProfile } from "@/services/profile";

/**
 * @function loadProfile
 * @param who {number | string} an osu! id or username
 * @returns {Promise<PlayerProfile>} the profile, or "busy" when this IP is over its limit
 */
export const loadProfile = async (who: number | string): Promise<PlayerProfile> => {
  const subject = `ip:${rateLimitSubject(clientIp(await headers()))}`;
  const hit = await limiter.hit(RATE_LIMITS.profileLookups, subject);
  if (!hit.allowed) return { status: "busy" };
  return getPlayerProfile(who, subject, new Date());
};
