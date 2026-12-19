/**
 * @file src/services/score-sources/osu.ts
 * @desc osu! as a background score source. Phase most_played pages through the player's most
 *       played beatmaps (100 a page, up to 500 maps, osu! standard only); phase map_scores asks
 *       osu! for the player's scores on each of those maps not covered yet, which brings in
 *       loved, graveyard and other plays the best list leaves out. One osu! call per step.
 *       Pinned, best and recent are read inline by src/services/scores.ts.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { OsuScore } from "@haruhimemoe/osu/shapes";
import { z } from "zod";
import { OSU_SEARCH_TIMEOUT_MS } from "@/constants/osu";
import { SERVER_USER_AGENT } from "@/constants/site";
import { MOST_PLAYED_MAX, MOST_PLAYED_PAGE } from "@/constants/sources";
import { getOsuClient, OsuApiError } from "@/lib/osu";
import { accessToken } from "@/lib/osu-search";
import type { ScoreSource, SourceCursor, SourceStep } from "@/services/score-sources/types";

const MOST_PLAYED_URL = (osuId: number) =>
  `https://osu.ppy.sh/api/v2/users/${osuId}/beatmapsets/most_played`;

const playedSchema = z.array(
  z.object({
    beatmap_id: z.number().int().positive(),
    beatmap: z.object({
      beatmapset_id: z.number().int(),
      version: z.string(),
      difficulty_rating: z.number(),
      mode: z.string(),
      checksum: z.string().nullish(),
    }),
    beatmapset: z.object({ title: z.string(), artist: z.string(), creator: z.string() }).nullish(),
  }),
);

const itemSchema = z.object({
  id: z.number().int().positive(),
  setId: z.number().int(),
  version: z.string(),
  stars: z.number(),
  checksum: z.string().nullable(),
  title: z.string(),
  artist: z.string(),
  creator: z.string(),
});

/** A most played map waiting for its scores to be asked for. */
export type QueuedMap = z.infer<typeof itemSchema>;

const cursorSchema = z.discriminatedUnion("phase", [
  z.object({
    phase: z.literal("most_played"),
    offset: z.number().int(),
    queue: z.array(itemSchema),
  }),
  z.object({ phase: z.literal("map_scores"), at: z.number().int(), queue: z.array(itemSchema) }),
]);

type OsuCursor = z.infer<typeof cursorSchema>;

const START: OsuCursor = { phase: "most_played", offset: 0, queue: [] };

/**
 * @function fetchMostPlayed
 * @param osuId {number} the player
 * @param offset {number} maps to skip
 * @param beforeCall {() => Promise<boolean>} the budget gate
 * @returns {Promise<{ maps: QueuedMap[]; count: number }>} osu! standard maps on the page and
 *          how many rows the page had (any mode)
 */
export const fetchMostPlayed = async (
  osuId: number,
  offset: number,
  beforeCall: () => Promise<boolean>,
): Promise<{ maps: QueuedMap[]; count: number }> => {
  if (!(await beforeCall())) throw new OsuApiError("budget", "osu! call budget spent");
  const url = new URL(MOST_PLAYED_URL(osuId));
  url.searchParams.set("limit", String(MOST_PLAYED_PAGE));
  url.searchParams.set("offset", String(offset));
  const response = await fetch(url, {
    headers: {
      authorization: `Bearer ${await accessToken()}`,
      accept: "application/json",
      "user-agent": SERVER_USER_AGENT,
    },
    signal: AbortSignal.timeout(OSU_SEARCH_TIMEOUT_MS),
  });
  if (!response.ok)
    throw new OsuApiError("http_error", `osu! most played answered ${response.status}`, {
      status: response.status,
    });
  const parsed = playedSchema.safeParse(await response.json());
  if (!parsed.success) throw new OsuApiError("bad_response", "osu! sent an unreadable list");
  const maps = parsed.data
    .filter((row) => row.beatmap.mode === "osu")
    .map((row) => ({
      id: row.beatmap_id,
      setId: row.beatmap.beatmapset_id,
      version: row.beatmap.version,
      stars: row.beatmap.difficulty_rating,
      checksum: row.beatmap.checksum ?? null,
      title: row.beatmapset?.title ?? "",
      artist: row.beatmapset?.artist ?? "",
      creator: row.beatmapset?.creator ?? "",
    }));
  return { maps, count: parsed.data.length };
};

/**
 * @function withMap
 * @param score {OsuScore} a score from the per-map list (which may leave the map out)
 * @param map {QueuedMap} the map it was set on
 * @returns {OsuScore} the score with its beatmap and set filled in
 */
export const withMap = (score: OsuScore, map: QueuedMap): OsuScore => ({
  ...score,
  beatmapId: score.beatmapId || map.id,
  beatmap: score.beatmap ?? {
    beatmapId: map.id,
    beatmapsetId: map.setId,
    version: map.version,
    starRating: map.stars,
    mode: "osu",
    checksum: map.checksum,
    maxCombo: null,
  },
  beatmapset: score.beatmapset ?? {
    beatmapsetId: map.setId,
    title: map.title,
    artist: map.artist,
    titleUnicode: null,
    artistUnicode: null,
    creator: map.creator,
  },
});

const readCursor = (cursor: SourceCursor | null): OsuCursor => {
  const parsed = cursorSchema.safeParse(cursor);
  return parsed.success ? parsed.data : START;
};

const mostPlayedStep = async (
  osuId: number,
  cursor: Extract<OsuCursor, { phase: "most_played" }>,
  beforeCall: () => Promise<boolean>,
  covered: ReadonlySet<number>,
): Promise<SourceStep> => {
  const page = await fetchMostPlayed(osuId, cursor.offset, beforeCall);
  const seen = new Set(cursor.queue.map((m) => m.id));
  const queue = [...cursor.queue, ...page.maps.filter((m) => !seen.has(m.id))];
  const offset = cursor.offset + MOST_PLAYED_PAGE;
  const last = page.count < MOST_PLAYED_PAGE || offset >= MOST_PLAYED_MAX;
  const next: OsuCursor = last
    ? { phase: "map_scores", at: 0, queue }
    : { phase: "most_played", offset, queue };
  const pagesLeft = last ? 0 : Math.ceil((MOST_PLAYED_MAX - offset) / MOST_PLAYED_PAGE);
  const toAsk = queue.filter((m) => !covered.has(m.id)).length;
  return { scores: [], cursor: next, done: false, left: pagesLeft + toAsk };
};

/** osu!: most played maps, then the player's scores on each. */
export const osuSource: ScoreSource = {
  id: "osu",
  step: async (osuId, raw, { beforeCall, covered }) => {
    const cursor = readCursor(raw);
    if (cursor.phase === "most_played") return mostPlayedStep(osuId, cursor, beforeCall, covered);
    let at = cursor.at;
    while (at < cursor.queue.length && covered.has(cursor.queue[at]?.id ?? 0)) at++;
    const map = cursor.queue[at];
    if (!map) return { scores: [], cursor: null, done: true, left: 0 };
    const scores = await getOsuClient().getBeatmapUserScores(map.id, osuId, {
      beforeCall,
      ruleset: "osu",
    });
    const next = at + 1;
    return {
      scores: scores
        .filter((s) => s.ruleset === "osu")
        .map((s) => ({ score: withMap(s, map), source: "other" as const })),
      cursor: { ...cursor, at: next },
      done: false,
      checked: [map.id],
      // Maps already covered are skipped without a call, so they don't count toward the ETA.
      left: cursor.queue.slice(next).filter((m) => !covered.has(m.id)).length,
    };
  },
};
