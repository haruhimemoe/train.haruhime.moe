/**
 * @file src/services/matches.ts
 * @desc One osu! multiplayer match, through match_cache: a finished match is read from osu! once
 *       and kept 30 days; an unfinished one (or one cut short at MATCH_MAX_PAGES) is read again
 *       once its copy is a minute old. Every osu! page goes through osuBudget. Answers a status
 *       instead of throwing on a spent budget or a missing match.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import "server-only";
import type { OsuMatch } from "@haruhimemoe/osu/shapes";
import { MATCH_CACHE_COLLECTION, QUERY_TIME_MS } from "@/constants/db";
import { MATCH_MAX_PAGES, MATCH_REFRESH_MS } from "@/constants/matches";
import { connectedDb } from "@/lib/db";
import { getOsuClient, OsuApiError, osuBudget } from "@/lib/osu";

/** A match_cache row. */
export type MatchCacheRow = { _id: number; match: OsuMatch; fetchedAt: Date; finished: boolean };

/** What loadMatch answered. */
export type MatchResult =
  | { status: "ok"; match: OsuMatch; finished: boolean; fetchedAt: Date }
  | { status: "not-found" }
  | { status: "busy" };

const collection = async () =>
  (await connectedDb()).collection<MatchCacheRow>(MATCH_CACHE_COLLECTION);

/**
 * @function loadMatch
 * @param matchId {number} the osu! match id
 * @param subject {string} the caller's rate-limit subject (an IP subject)
 * @param now {Date} the time the cache ages from
 * @returns {Promise<MatchResult>} the match, "not-found" when osu! has none, "busy" when the
 *          budget is spent (a stale copy is still served then)
 */
export const loadMatch = async (
  matchId: number,
  subject: string,
  now: Date,
): Promise<MatchResult> => {
  const cache = await collection();
  const row = await cache.findOne({ _id: matchId }, { maxTimeMS: QUERY_TIME_MS });
  if (row && (row.finished || now.getTime() - row.fetchedAt.getTime() < MATCH_REFRESH_MS)) {
    return { status: "ok", match: row.match, finished: row.finished, fetchedAt: row.fetchedAt };
  }
  try {
    const lookup = await getOsuClient().getMatch(matchId, {
      beforeCall: osuBudget.gate(subject),
      maxPages: MATCH_MAX_PAGES,
    });
    if (!lookup) return { status: "not-found" };
    const finished = lookup.complete && lookup.match.endTime !== null;
    await cache.replaceOne(
      { _id: matchId },
      { match: lookup.match, fetchedAt: now, finished },
      { upsert: true },
    );
    return { status: "ok", match: lookup.match, finished, fetchedAt: now };
  } catch (error) {
    if (error instanceof OsuApiError && error.code === "budget") {
      return row
        ? { status: "ok", match: row.match, finished: row.finished, fetchedAt: row.fetchedAt }
        : { status: "busy" };
    }
    throw error;
  }
};
