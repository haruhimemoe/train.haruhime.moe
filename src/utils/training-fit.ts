/**
 * @file src/utils/training-fit.ts
 * @desc How a player fits a pool for training: each slot's map rated with its slot's mods (FM
 *       played the better of NM and HD), fitPool's verdict and bottleneck per slot, then
 *       practicePlan over the same picks. Pure; the maps' demands come in from the caller.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  type FitInput,
  fitMap,
  type MapDemand,
  type MapFit,
  type MapShape,
  type PracticePlan,
  type Profile,
  practicePlan,
} from "@haruhimemoe/analysis";
import { type PoolMap, SLOT_GROUPS, slotGroupOf, slotModOptions } from "@/utils/pool-text";

/** One slot's row: the map, the mods it's read with, its stars after them and its fit (null until rated). */
export type SlotFit = {
  slot: string;
  beatmapId: number;
  mods: string[];
  stars: number | null;
  fit: MapFit | null;
};

/** A pool fitted to a player. */
export type PoolFit = { rows: SlotFit[]; plan: PracticePlan };

/** Looks up a map's demand with mods. */
export type DemandOf = (beatmapId: number, mods: readonly string[]) => MapDemand | undefined;

/** Looks up a map's shape (alt and tech only count with one); undefined while not read. */
export type ShapeOf = (beatmapId: number) => MapShape | undefined;

const slotOrder = (slot: string): number => {
  const group = SLOT_GROUPS.indexOf(slotGroupOf(slot));
  return group * 100 + (Number(slot.slice(2)) || 0);
};

/**
 * @function sortSlots
 * @param maps {readonly T[]} maps with a slot
 * @returns {T[]} in pool order: NM, HD, HR, DT, FM, TB, then by number
 */
export const sortSlots = <T extends { slot: string }>(maps: readonly T[]): T[] =>
  [...maps].sort((a, b) => slotOrder(a.slot) - slotOrder(b.slot));

/**
 * @function fitTrainingPool
 * @param profile {Profile} the player
 * @param maps {readonly PoolMap[]} the pool
 * @param demandOf {DemandOf} each map's demand after mods (undefined while not rated)
 * @param shapeOf {ShapeOf} optional: each map's shape
 * @returns {PoolFit} a row per slot in pool order, and the practice plan keyed by slot
 */
export const fitTrainingPool = (
  profile: Profile,
  maps: readonly PoolMap[],
  demandOf: DemandOf,
  shapeOf?: ShapeOf,
): PoolFit => {
  const picks: FitInput[] = [];
  const rows = sortSlots(maps).map((m): SlotFit => {
    let best: { fit: MapFit; input: FitInput } | null = null;
    for (const mods of slotModOptions(m.slot)) {
      const map = demandOf(m.beatmapId, mods);
      if (!map) continue;
      const shape = shapeOf?.(m.beatmapId);
      const input: FitInput = { key: m.slot, map, mods, ...(shape ? { shape } : {}) };
      const fit = fitMap(profile, input);
      if (!best || fit.load < best.fit.load) best = { fit, input };
    }
    if (best) picks.push(best.input);
    return {
      slot: m.slot,
      beatmapId: m.beatmapId,
      mods: best?.input.mods ?? slotModOptions(m.slot)[0] ?? [],
      stars: best?.input.map.stars ?? null,
      fit: best?.fit ?? null,
    };
  });
  return { rows, plan: practicePlan(profile, picks) };
};
