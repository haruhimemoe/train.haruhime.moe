/**
 * @file src/lib/profile-request.ts
 * @desc A profile for a server page: the visitor's IP subject from the request headers, one profileLookups hit per page view (over the limit reads as busy), then getPlayerProfile or getProfileWithSamples.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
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
 * @returns {Promise<PlayerProfile>} the profile, or "busy" when this IP is over its limit
 */
export const loadProfile = async (who: number | string): Promise<PlayerProfile> => {
  const subject = await lookupSubject();
  if (!subject) return { status: "busy" };
  return getPlayerProfile(who, subject, new Date());
};

/**
 * @function loadProfileWithSamples
 * @param who {number | string} an osu! id or username
 * @returns {Promise<ProfileWithSamples>} the profile with its samples, or "busy" when this IP
 *          is over its limit. Each call is one profile lookup.
 */
export const loadProfileWithSamples = async (who: number | string): Promise<ProfileWithSamples> => {
  const subject = await lookupSubject();
  if (!subject) return { status: "busy" };
  return getProfileWithSamples(who, subject, new Date());
};
