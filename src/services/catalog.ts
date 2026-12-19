/**
 * @file src/services/catalog.ts
 * @desc The map skill catalog walk: pages through osu!'s beatmapset search for one status from
 *       the stored cursor, rates beatmaps not stored yet (or updated since) at NM, HR and DT,
 *       classifies them and upserts map_catalog rows. Each search page goes through the osu!
 *       budget under its own "catalog" subject (20 a minute, so users keep the rest of the
 *       global 50). The cursor is saved after each finished page; a page cut short by the
 *       download cap is searched again next run, and its stored maps are skipped. Stored maps
 *       without sub-skill shares, or rated under an older RATING_VERSION, are rated again within the
 *       same download cap (backfill); a status walked under an older version walks again.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import {
  CATALOG_REWALK_MS,
  CATALOG_SUBJECT,
  DEFAULT_CATALOG_CALLS,
  MAX_CATALOG_DOWNLOADS,
  RATING_VERSION,
} from "@/constants/catalog";
import { CATALOG_CURSOR_COLLECTION, MAP_CATALOG_COLLECTION } from "@/constants/db";
import { OSU_FILE_CONCURRENCY, SEARCH_STATUSES } from "@/constants/osu";
import { connectedDb } from "@/lib/db";
import { OsuApiError, osuBudget } from "@/lib/osu";
import { type OsuBeatmapsetRow, type SearchStatus, searchBeatmapsets } from "@/lib/osu-search";
import { type RateMap, rateCatalogMap } from "@/services/catalog-rate";
import { type CatalogMeta, type CatalogRow, catalogId, catalogRows } from "@/utils/catalog-rows";

/** Where one status's walk left off. */
export type CursorRow = {
  _id: SearchStatus;
  cursor: string | null;
  pages: number;
  done: boolean;
  /** RATING_VERSION the walk ran under; missing on walks from before it. */
  ratingVersion?: number;
  updatedAt: Date;
};

/** A run's options: the status (default: the next one due), calls, downloads, the time. */
export type CatalogOptions = {
  status?: SearchStatus;
  maxCalls?: number;
  maxDownloads?: number;
  now?: Date;
  rate?: RateMap;
  onPage?: (run: CatalogRun) => void;
};

/** What a run did. */
export type CatalogRun = {
  status: SearchStatus;
  processed: number;
  rated: number;
  skipped: number;
  cursor: string | null;
  done: boolean;
};

type Work = CatalogMeta & { checksum: string | null };

const workOf = (set: OsuBeatmapsetRow): Work[] =>
  set.beatmaps
    .filter((b) => b.mode === "osu")
    .map((b) => ({
      beatmapId: b.id,
      setId: set.id,
      status: set.status,
      artist: set.artist,
      title: set.title,
      version: b.version,
      mapper: set.creator,
      sourceUpdated: b.last_updated ?? set.last_updated ?? null,
      checksum: b.checksum ?? null,
    }));

const nextStatus = (rows: readonly CursorRow[]): SearchStatus => {
  const open = SEARCH_STATUSES.find(
    (s) => !rows.some((r) => r._id === s && r.done && (r.ratingVersion ?? 0) >= RATING_VERSION),
  );
  if (open) return open;
  return (
    [...rows].sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())[0]?._id ?? "ranked"
  );
};

const isNewer = (incoming: string | null, stored: string | null | undefined): boolean =>
  !!incoming && !!stored && Date.parse(incoming) > Date.parse(stored);

/**
 * @function runCatalog
 * @param options {CatalogOptions} status, budgets, the time, and (tests) the rater
 * @returns {Promise<CatalogRun>} beatmaps seen, rated and skipped, the saved cursor, and
 *          whether the status's walk reached its end
 */
export const runCatalog = async (options: CatalogOptions = {}): Promise<CatalogRun> => {
  const now = options.now ?? new Date();
  const rate = options.rate ?? rateCatalogMap;
  const maxCalls = options.maxCalls ?? DEFAULT_CATALOG_CALLS;
  const maxDownloads = options.maxDownloads ?? MAX_CATALOG_DOWNLOADS;
  const db = await connectedDb();
  const cursors = db.collection<CursorRow>(CATALOG_CURSOR_COLLECTION);
  const rows = db.collection<CatalogRow>(MAP_CATALOG_COLLECTION);
  const status = options.status ?? nextStatus(await cursors.find({}).toArray());
  const saved = await cursors.findOne({ _id: status });
  const run: CatalogRun = { status, processed: 0, rated: 0, skipped: 0, cursor: null, done: false };
  // A walk finished under an older rating starts again from the top, to re-rate every row.
  const stale = (saved?.ratingVersion ?? 0) < RATING_VERSION;
  if (saved?.done && !stale && now.getTime() - saved.updatedAt.getTime() < CATALOG_REWALK_MS)
    return { ...run, done: true };
  const restart = saved?.done || stale;
  let cursor = restart ? null : (saved?.cursor ?? null);
  let pages = restart ? 0 : (saved?.pages ?? 0);
  const save = (done: boolean) =>
    cursors.replaceOne(
      { _id: status },
      { cursor, pages, done, ratingVersion: RATING_VERSION, updatedAt: now },
      { upsert: true },
    );
  const gate = osuBudget.gate(CATALOG_SUBJECT);
  let downloads = 0;
  for (let calls = 0; calls < maxCalls; calls++) {
    let page: Awaited<ReturnType<typeof searchBeatmapsets>>;
    try {
      page = await searchBeatmapsets({ status, cursor }, gate);
    } catch (error) {
      if (!(error instanceof OsuApiError && error.code === "budget"))
        console.error("[catalog] search", error);
      break;
    }
    const work = page.sets.flatMap(workOf);
    const stored = await rows
      .find(
        { _id: { $in: work.map((w) => catalogId(w.beatmapId, "NM")) } },
        { projection: { beatmapId: 1, sourceUpdated: 1, subShares: 1, ratingVersion: 1 } },
      )
      .toArray();
    const known = new Map(stored.map((r) => [r.beatmapId, r.sourceUpdated]));
    const current = new Set(
      stored
        .filter((r) => r.subShares && (r.ratingVersion ?? 0) >= RATING_VERSION)
        .map((r) => r.beatmapId),
    );
    const todo = work.filter(
      (w) =>
        !known.has(w.beatmapId) ||
        !current.has(w.beatmapId) ||
        isNewer(w.sourceUpdated, known.get(w.beatmapId)),
    );
    run.processed += work.length - todo.length;
    run.skipped += work.length - todo.length;
    let cut = false;
    for (let i = 0; i < todo.length; i += OSU_FILE_CONCURRENCY) {
      const room = maxDownloads - downloads;
      if (room <= 0) {
        cut = true;
        break;
      }
      const batch = todo.slice(i, i + Math.min(OSU_FILE_CONCURRENCY, room));
      downloads += batch.length;
      if (batch.length < Math.min(OSU_FILE_CONCURRENCY, todo.length - i)) cut = true;
      const rated = await Promise.all(batch.map((w) => rate(w.beatmapId, w.checksum)));
      const writes = batch.flatMap((w, j) => {
        const r = rated[j];
        run.processed++;
        if (!r) {
          run.skipped++;
          return [];
        }
        run.rated++;
        const { checksum: _, ...meta } = w;
        return catalogRows(meta, r, now).map((doc) => ({
          replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true },
        }));
      });
      if (writes.length > 0) await rows.bulkWrite(writes, { ordered: false });
      if (cut) break;
    }
    if (cut) break;
    cursor = page.cursor;
    pages++;
    run.done = cursor === null;
    await save(run.done);
    options.onPage?.({ ...run, cursor });
    if (run.done) break;
  }
  if (!run.done) await save(false);
  return { ...run, cursor };
};
