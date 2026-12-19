/**
 * @file src/lib/profile-request.ts
 * @desc A profile for a server page: the visitor's IP subject from the request headers, one profileLookups hit per page view (over the limit reads stored scores only, busy when there are none), then getPlayerProfile or getProfileWithSamples.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { clientIp, rateLimitSubject } from "@haruhimemoe/next-kit/server";
import { headers } from "next/headers";
import { RATE_LIMITS } from "@/constants/api";
import { limiter } from "@/lib/rate-limit";
import {
  getPlayerProfile,
  getProfileWithSamples,
  type PlayerProfile,
  type ProfileWithSamples,
} from "@/services/profile";

const lookupSubject = async (): Promise<string | null> => {
  const subject = `ip:${rateLimitSubject(clientIp(await headers()))}`;
  const hit = await limiter.hit(RATE_LIMITS.profileLookups, subject);
  return hit.allowed ? subject : null;
};

/**
 * @function loadProfile
 * @param who {number | string} an osu! id or username
 * @returns {Promise<PlayerProfile>} the profile, from stored scores only when this IP is over its limit
 */
export const loadProfile = async (who: number | string): Promise<PlayerProfile> => {
  return getPlayerProfile(who, await lookupSubject(), new Date());
};

/**
 * @function loadProfileWithSamples
 * @param who {number | string} an osu! id or username
 * @returns {Promise<ProfileWithSamples>} the profile with its samples, from stored scores
 *          only when this IP is over its limit. Each call is one profile lookup.
 */
export const loadProfileWithSamples = async (who: number | string): Promise<ProfileWithSamples> => {
  return getProfileWithSamples(who, await lookupSubject(), new Date());
};
