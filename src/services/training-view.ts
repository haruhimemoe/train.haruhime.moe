/**
 * @file src/services/training-view.ts
 * @desc A pool ready to fit: each map's names from osu! (getBeatmaps, one call per 50 maps,
 *       through the caller's budget gate) and its demand with each mod choice its slot allows
 *       (getDemands, cached in map_demands). Maps not rated yet count as pending.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { MapDemand, MapShape } from "@haruhimemoe/analysis";
import { getOsuClient } from "@/lib/osu";
import { getDemands } from "@/services/demands";
import { type PoolMap, slotModOptions } from "@/utils/pool-text";
import { demandKey } from "@/utils/samples";
import type { DemandOf, ShapeOf } from "@/utils/training-fit";

/** What a row shows about its map. */
export type PoolMapMeta = {
  beatmapId: number;
  setId: number;
  artist: string;
  title: string;
  version: string;
  mapper: string;
  stars: number;
  lengthSec: number;
  bpm: number;
};

/** The pool's map names and demands. */
export type PoolView = {
  metas: Map<number, PoolMapMeta>;
  demandOf: DemandOf;
  shapeOf: ShapeOf;
  pending: number;
};

const keyOf = (beatmapId: number, mods: readonly string[]): string =>
  demandKey(
    beatmapId,
    mods.map((acronym) => ({ acronym })),
  );

/**
 * @function loadPoolView
 * @param maps {readonly PoolMap[]} the pool
 * @param beforeCall {() => Promise<boolean>} the budget gate for the getBeatmaps calls
 * @returns {Promise<PoolView>} names by beatmap id, a demand lookup, and how many maps wait to be rated
 */
export const loadPoolView = async (
  maps: readonly PoolMap[],
  beforeCall: () => Promise<boolean>,
): Promise<PoolView> => {
  const ids = [...new Set(maps.map((m) => m.beatmapId))];
  const lookup = await getOsuClient().getBeatmaps(ids, { beforeCall });
  const metas = new Map<number, PoolMapMeta>();
  for (const [id, b] of lookup.found) {
    if (b.mode !== "osu") continue;
    metas.set(id, {
      beatmapId: id,
      setId: b.beatmapsetId,
      artist: b.artist,
      title: b.title,
      version: b.version,
      mapper: b.creator,
      stars: b.starRating,
      lengthSec: b.lengthSeconds,
      bpm: b.bpm,
    });
  }
  const wants = maps.flatMap((m) =>
    slotModOptions(m.slot).map((mods) => ({
      key: keyOf(m.beatmapId, mods),
      beatmapId: m.beatmapId,
      mods: mods.map((acronym) => ({ acronym })),
      checksum: lookup.found.get(m.beatmapId)?.checksum ?? null,
    })),
  );
  const { found } = await getDemands(wants);
  const demandOf: DemandOf = (beatmapId, mods): MapDemand | undefined =>
    found.get(keyOf(beatmapId, mods))?.map;
  // The shape is read before mods, so any rated mod set of the map has it.
  const shapes = new Map<number, MapShape>();
  for (const w of wants) {
    const shape = found.get(w.key)?.shape;
    if (shape && !shapes.has(w.beatmapId)) shapes.set(w.beatmapId, shape);
  }
  const shapeOf: ShapeOf = (beatmapId) => shapes.get(beatmapId);
  const pending = maps.filter((m) =>
    slotModOptions(m.slot).every((mods) => !found.has(keyOf(m.beatmapId, mods))),
  ).length;
  return { metas, demandOf, shapeOf, pending };
};
