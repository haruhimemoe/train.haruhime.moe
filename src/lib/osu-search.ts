/**
 * @file src/lib/osu-search.ts
 * @desc osu!'s beatmapset search (GET /api/v2/beatmapsets/search), which @haruhimemoe/osu 0.11.0
 *       doesn't have yet. Temporary: moves into @haruhimemoe/osu as searchBeatmapsets at its next
 *       release. Uses a client-credentials token (public scope) for the app's OSU_CLIENT_ID and
 *       OSU_CLIENT_SECRET, kept in memory until a minute before it expires. Every search asks
 *       beforeCall first; a no throws OsuApiError "budget", like the osu client does.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import { z } from "zod";
import {
  OSU_SEARCH_TIMEOUT_MS,
  OSU_SEARCH_URL,
  OSU_TOKEN_URL,
  type SEARCH_STATUSES,
} from "@/constants/osu";
import { SERVER_USER_AGENT } from "@/constants/site";
import { getServerEnv } from "@/env";
import { OsuApiError } from "@/lib/osu";

const searchBeatmapSchema = z.object({
  id: z.number().int().positive(),
  mode: z.string(),
  version: z.string(),
  difficulty_rating: z.number(),
  total_length: z.number(),
  bpm: z.number().nullish(),
  ar: z.number(),
  accuracy: z.number(),
  cs: z.number(),
  checksum: z.string().nullish(),
  last_updated: z.string().nullish(),
  max_combo: z.number().nullish(),
});

const searchSetSchema = z.object({
  id: z.number().int().positive(),
  artist: z.string(),
  title: z.string(),
  creator: z.string(),
  status: z.string(),
  last_updated: z.string().nullish(),
  beatmaps: z.array(searchBeatmapSchema).default([]),
});

const searchSchema = z.object({
  beatmapsets: z.array(searchSetSchema),
  cursor_string: z.string().nullish(),
});

const tokenSchema = z.object({ access_token: z.string().min(1), expires_in: z.number() });

/** One beatmapset from a search page, with its difficulties. */
export type OsuBeatmapsetRow = z.infer<typeof searchSetSchema>;

/** A beatmapset status the search filters on. */
export type SearchStatus = (typeof SEARCH_STATUSES)[number];

/** What to search: a status, the cursor from the last page, the order. */
export type SearchQuery = { status: SearchStatus; cursor?: string | null; sort?: string };

let token: { value: string; until: number } | null = null;

/**
 * @function resetSearchToken
 * @returns {void} forgets the cached token (tests)
 */
export const resetSearchToken = (): void => {
  token = null;
};

/**
 * @function accessToken
 * @returns {Promise<string>} the client-credentials token, cached until a minute before it
 *          expires (search and the most played reader share it)
 */
export const accessToken = async (): Promise<string> => {
  if (token && token.until > Date.now()) return token.value;
  const env = getServerEnv();
  const response = await fetch(OSU_TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": SERVER_USER_AGENT },
    body: JSON.stringify({
      client_id: env.OSU_CLIENT_ID,
      client_secret: env.OSU_CLIENT_SECRET,
      grant_type: "client_credentials",
      scope: "public",
    }),
    signal: AbortSignal.timeout(OSU_SEARCH_TIMEOUT_MS),
  });
  const parsed = tokenSchema.safeParse(response.ok ? await response.json() : null);
  if (!parsed.success)
    throw new OsuApiError("http_error", "osu! refused the search token", {
      status: response.status,
    });
  token = {
    value: parsed.data.access_token,
    until: Date.now() + (parsed.data.expires_in - 60) * 1000,
  };
  return token.value;
};

/**
 * @function searchBeatmapsets
 * @param query {SearchQuery} status, cursor (null or absent for the first page), sort
 *        (default updated_desc)
 * @param beforeCall {() => Promise<boolean>} the budget gate, asked before the search call
 * @returns {Promise<{ sets: OsuBeatmapsetRow[]; cursor: string | null }>} one page of osu!
 *          standard sets and the cursor for the next (null on the last page)
 * @throws {OsuApiError} "budget" when the gate says no, "http_error" or "bad_response" when
 *         osu! fails or sends something unreadable
 */
export const searchBeatmapsets = async (
  query: SearchQuery,
  beforeCall: () => Promise<boolean>,
): Promise<{ sets: OsuBeatmapsetRow[]; cursor: string | null }> => {
  if (!(await beforeCall())) throw new OsuApiError("budget", "osu! call budget spent");
  const url = new URL(OSU_SEARCH_URL);
  url.searchParams.set("m", "0");
  url.searchParams.set("s", query.status);
  url.searchParams.set("sort", query.sort ?? "updated_desc");
  if (query.cursor) url.searchParams.set("cursor_string", query.cursor);
  const response = await fetch(url, {
    headers: {
      authorization: `Bearer ${await accessToken()}`,
      accept: "application/json",
      "user-agent": SERVER_USER_AGENT,
    },
    signal: AbortSignal.timeout(OSU_SEARCH_TIMEOUT_MS),
  });
  if (!response.ok)
    throw new OsuApiError("http_error", `osu! search answered ${response.status}`, {
      status: response.status,
    });
  const parsed = searchSchema.safeParse(await response.json());
  if (!parsed.success) throw new OsuApiError("bad_response", "osu! search sent an unreadable page");
  return { sets: parsed.data.beatmapsets, cursor: parsed.data.cursor_string ?? null };
};
