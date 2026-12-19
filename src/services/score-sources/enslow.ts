/**
 * @file src/services/score-sources/enslow.ts
 * @desc The enslow score DB (sv2db, MySQL) as a background score source: every multiplayer
 *       score a player set, which osu!'s best and recent lists never show. Pages newest first by
 *       event id, ENSLOW_PAGE scores a step, up to ENSLOW_MAX_SCORES, passed osu! standard only,
 *       on maps the DB knows. Its own server, so it spends no osu! budget. Off (done at
 *       once) when ENSLOW_DB_URL is unset.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { OsuScore, ScoreRank } from "@haruhimemoe/osu/shapes";
import { createPool, type Pool, type RowDataPacket } from "mysql2/promise";
import { z } from "zod";
import { ENSLOW_CA, ENSLOW_MAX_SCORES, ENSLOW_PAGE } from "@/constants/enslow";
import { getEnslowDbUrl } from "@/env";
import type { ScoreSource, SourceCursor } from "@/services/score-sources/types";

/** One joined row: the score, its map and (when known) its set. */
export type EnslowRow = {
  event_id: number;
  beatmap_id: number;
  rank: string;
  total_score: number | null;
  legacy_total_score: number | null;
  accuracy: number | null;
  max_combo: number | null;
  great: number | null;
  ok: number | null;
  meh: number | null;
  miss: number | null;
  mods_settings: unknown;
  passed: number | null;
  is_perfect_combo: number | null;
  ended_at: Date | string | null;
  beatmapset_id: number;
  version: string | null;
  sr: number | null;
  title: string | null;
  artist: string | null;
  title_unicode: string | null;
  artist_unicode: string | null;
  creator: string | null;
};

/** Reads one page: the player's scores older than `before` (newest first). */
export type EnslowQuery = (
  osuId: number,
  before: number | null,
  limit: number,
) => Promise<EnslowRow[]>;

const RANKS: readonly ScoreRank[] = ["XH", "X", "SH", "S", "A", "B", "C", "D", "F"];

const cursorSchema = z.object({
  before: z.number().int().positive(),
  taken: z.number().int().min(0),
});

const modsSchema = z.array(
  z.object({
    acronym: z.string().min(1),
    settings: z.record(z.string(), z.unknown()).nullish(),
  }),
);

const SQL = `SELECT s.event_id, s.beatmap_id, s.rank, s.total_score, s.legacy_total_score,
  s.accuracy, s.max_combo, s.great, s.ok, s.meh, s.miss, s.mods_settings, s.passed,
  s.is_perfect_combo, s.ended_at, b.beatmapset_id, b.version, b.sr, bs.title, bs.artist,
  bs.title_unicode, bs.artist_unicode, bs.creator
FROM scores s
JOIN beatmaps b ON b.beatmap_id = s.beatmap_id
LEFT JOIN beatmapsets bs ON bs.beatmapset_id = b.beatmapset_id
WHERE s.user_id = ? AND s.ruleset = 'osu' AND s.passed = 1 AND s.accuracy IS NOT NULL
  AND s.event_id < ?
ORDER BY s.event_id DESC
LIMIT ?`;

const count = (n: number | null): number => n ?? 0;

const rankOf = (rank: string): ScoreRank => RANKS.find((r) => r === rank) ?? "F";

/**
 * @function toEnslowScore
 * @param row {EnslowRow} a joined row from sv2db
 * @param osuId {number} the player
 * @returns {OsuScore} the score in osu!'s shape; its id is the negated event id, so it never
 *          clashes with a real osu! score id
 */
export const toEnslowScore = (row: EnslowRow, osuId: number): OsuScore => {
  const mods = modsSchema.safeParse(row.mods_settings);
  return {
    id: -row.event_id,
    userId: osuId,
    beatmapId: row.beatmap_id,
    ruleset: "osu",
    mods: mods.success
      ? mods.data.map((m) =>
          m.settings ? { acronym: m.acronym, settings: m.settings } : { acronym: m.acronym },
        )
      : [],
    accuracy: row.accuracy ?? 0,
    maxCombo: count(row.max_combo),
    statistics: {
      great: count(row.great),
      ok: count(row.ok),
      meh: count(row.meh),
      miss: count(row.miss),
    },
    maximumStatistics: null,
    rank: rankOf(row.rank),
    pp: null,
    totalScore: count(row.total_score),
    legacyTotalScore: row.legacy_total_score,
    passed: row.passed === 1,
    perfectCombo: row.is_perfect_combo === 1,
    endedAt: new Date(row.ended_at ?? 0).toISOString(),
    weightedPp: null,
    beatmap: {
      beatmapId: row.beatmap_id,
      beatmapsetId: row.beatmapset_id,
      version: row.version ?? "",
      starRating: row.sr ?? 0,
      mode: "osu",
      checksum: null,
      maxCombo: null,
    },
    beatmapset:
      row.title === null
        ? null
        : {
            beatmapsetId: row.beatmapset_id,
            title: row.title,
            artist: row.artist ?? "",
            titleUnicode: row.title_unicode,
            artistUnicode: row.artist_unicode,
            creator: row.creator ?? "",
          },
    user: null,
  };
};

// The server's cert is MySQL's auto-generated one: trust only its pinned CA. It names no host,
// so the hostname check is off; the chain check still runs. (mysql2 passes it on to tls.)
const SSL = { ca: ENSLOW_CA, checkServerIdentity: () => undefined };

let pool: Pool | null = null;

const poolFor = (uri: string): Pool => {
  pool ??= createPool({
    uri,
    connectionLimit: 2,
    maxIdle: 0,
    idleTimeout: 30_000,
    connectTimeout: 10_000,
    ssl: SSL,
  });
  return pool;
};

const dbQuery: EnslowQuery = async (osuId, before, limit) => {
  const uri = getEnslowDbUrl();
  if (!uri) return [];
  const [rows] = await poolFor(uri).query<(EnslowRow & RowDataPacket)[]>(SQL, [
    osuId,
    before ?? Number.MAX_SAFE_INTEGER,
    limit,
  ]);
  return rows;
};

const readCursor = (cursor: SourceCursor | null) => {
  const parsed = cursorSchema.safeParse(cursor);
  return parsed.success ? parsed.data : null;
};

/**
 * @function createEnslowSource
 * @param query {EnslowQuery} reads a page (tests pass their own)
 * @param enabled {() => boolean} whether the DB is configured
 * @returns {ScoreSource} the enslow score DB source
 */
export const createEnslowSource = (query: EnslowQuery, enabled: () => boolean): ScoreSource => ({
  id: "enslow",
  step: async (osuId, raw) => {
    if (!enabled()) return { scores: [], cursor: null, done: true, left: 0 };
    const cursor = readCursor(raw);
    const taken = cursor?.taken ?? 0;
    const limit = Math.min(ENSLOW_PAGE, ENSLOW_MAX_SCORES - taken);
    const rows = await query(osuId, cursor?.before ?? null, limit);
    const last = rows.at(-1);
    const total = taken + rows.length;
    const done = !last || rows.length < limit || total >= ENSLOW_MAX_SCORES;
    return {
      scores: rows.map((row) => ({ score: toEnslowScore(row, osuId), source: "other" as const })),
      cursor: last ? { before: last.event_id, taken: total } : null,
      done,
      left: done ? 0 : 1,
    };
  },
});

/** The enslow score DB source; done at once when ENSLOW_DB_URL is unset. */
export const enslowSource: ScoreSource = createEnslowSource(dbQuery, () =>
  Boolean(getEnslowDbUrl()),
);
