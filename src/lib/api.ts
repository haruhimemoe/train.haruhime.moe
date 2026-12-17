/**
 * @file src/lib/api.ts
 * @desc Route helpers shared by train's API routes: the same-site check (next-kit's refuseCrossSite for this site), a per-user limit keyed by osu! id, and an empty no-store 204.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import {
  noStore,
  type RateLimitRule,
  refuseCrossSite as refuseForeign,
  userSubject,
} from "@haruhimemoe/next-kit/server";
import { SITE } from "@/constants/site";
import { refuseOverLimit } from "@/lib/rate-limit";
import type { SessionUser } from "@/schemas/session-user";

/**
 * @function refuseCrossSite
 * @param request {Request} a write
 * @returns {Response | null} a 403 for a request from another site, otherwise null
 */
export const refuseCrossSite = (request: Request): Response | null =>
  refuseForeign(request, { siteUrl: SITE.url, siteTitle: SITE.title });

/**
 * @function limitUser
 * @param rule {RateLimitRule} the limit
 * @param user {Pick<SessionUser, "osuId">} who is writing
 * @returns {Promise<Response | null>} a 429 when they're over it, otherwise null
 */
export const limitUser = (
  rule: RateLimitRule,
  user: Pick<SessionUser, "osuId">,
): Promise<Response | null> => refuseOverLimit(rule, userSubject(user));

/**
 * @function noContent
 * @returns {Response} an empty, no-store 204
 */
export const noContent = (): Response => noStore(new Response(null, { status: 204 }));
