/**
 * @file src/lib/osu-pinned.ts
 * @desc A player's pinned scores, which @haruhimemoe/osu 0.10.0 doesn't fetch (its user score
 *       types are best, recent and firsts). A client-credentials token of its own, cached until a
 *       minute before it expires, then GET /users/{id}/scores/pinned in the lazer format,
 *       parsed with the package's own score schema. Remove once the package fetches "pinned".
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import "server-only";
import { type OsuScore, osuScoreSchema, toOsuScore } from "@haruhimemoe/osu/shapes";
import { z } from "zod";
import { SERVER_USER_AGENT } from "@/constants/site";
import { getServerEnv } from "@/env";

const BASE = "https://osu.ppy.sh";
const TIMEOUT_MS = 10_000;
const tokenSchema = z.object({ access_token: z.string().min(1), expires_in: z.number() });

let token: { value: string; until: number } | null = null;

const getToken = async (): Promise<string> => {
  if (token && token.until > Date.now()) return token.value;
  const env = getServerEnv();
  const response = await fetch(`${BASE}/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": SERVER_USER_AGENT },
    body: JSON.stringify({
      client_id: Number(env.OSU_CLIENT_ID),
      client_secret: env.OSU_CLIENT_SECRET,
      grant_type: "client_credentials",
      scope: "public",
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`osu! token: ${response.status}`);
  const body = tokenSchema.parse(await response.json());
  token = { value: body.access_token, until: Date.now() + (body.expires_in - 60) * 1000 };
  return token.value;
};

/**
 * @function getPinnedScores
 * @param userId {number} osu! user id
 * @param options {{ limit: number; beforeCall: () => Promise<boolean> }} how many (1 to 100) and
 *        the budget gate, asked once
 * @returns {Promise<OsuScore[]>} the pinned osu! standard scores; empty when the budget says no
 *          or osu! has none. Rows that don't parse are skipped.
 * @throws {Error} when osu! answers an error status or times out
 */
export const getPinnedScores = async (
  userId: number,
  options: { limit: number; beforeCall: () => Promise<boolean> },
): Promise<OsuScore[]> => {
  if (!(await options.beforeCall())) return [];
  const url = new URL(`/api/v2/users/${userId}/scores/pinned`, BASE);
  url.searchParams.set("mode", "osu");
  url.searchParams.set("limit", String(options.limit));
  const response = await fetch(url, {
    headers: {
      authorization: `Bearer ${await getToken()}`,
      "x-api-version": "20220705",
      "user-agent": SERVER_USER_AGENT,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`osu! pinned scores: ${response.status}`);
  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    const parsed = osuScoreSchema.safeParse(row);
    return parsed.success ? [toOsuScore(parsed.data)] : [];
  });
};
