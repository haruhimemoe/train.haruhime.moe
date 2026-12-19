/**
 * @file src/services/team-pools.ts
 * @desc The signed-in player's saved pools (saved_pools, written by the training pages) as
 *       teams read them: the list for a picker, and one pool's maps rated after mods (the
 *       map_demands cache) as fit inputs keyed by slot. Rows are checked on the way out, so a
 *       bad row reads as no pool.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import type { FitInput } from "@haruhimemoe/analysis";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { QUERY_TIME_MS, SAVED_POOLS_COLLECTION } from "@/constants/db";
import { connectedDb } from "@/lib/db";
import { getDemands } from "@/services/demands";
import { demandKey } from "@/utils/samples";
import { isReserved, modAcronyms } from "@/utils/team-draft";

const PoolSchema = z.object({
  _id: z.instanceof(ObjectId).or(z.string()),
  name: z.string(),
  maps: z
    .array(
      z.object({
        slot: z.string().min(1).max(16),
        beatmapId: z.number().int().positive(),
        mods: z.union([z.string(), z.array(z.string())]).default([]),
      }),
    )
    .max(64),
});

/** A saved pool, as a picker lists it. */
export type PoolChoice = { id: string; name: string; maps: number };

/** One pool ready for team math. */
export type PoolInputs = {
  id: string;
  name: string;
  slots: string[];
  inputs: FitInput[];
  reserved: string[];
  pending: number;
};

const parse = (row: unknown) => {
  const parsed = PoolSchema.safeParse(row);
  return parsed.success ? { ...parsed.data, id: String(parsed.data._id) } : null;
};

/**
 * @function listPools
 * @param ownerId {number} the owner
 * @returns {Promise<PoolChoice[]>} their saved pools, newest first
 */
export const listPools = async (ownerId: number): Promise<PoolChoice[]> => {
  const rows = await (await connectedDb())
    .collection(SAVED_POOLS_COLLECTION)
    .find({ ownerId }, { maxTimeMS: QUERY_TIME_MS })
    .sort({ importedAt: -1 })
    .limit(20)
    .toArray();
  return rows.flatMap((row) => {
    const pool = parse(row);
    return pool ? [{ id: pool.id, name: pool.name, maps: pool.maps.length }] : [];
  });
};

/**
 * @function loadPoolInputs
 * @param ownerId {number} the owner
 * @param id {string} the pool id
 * @returns {Promise<PoolInputs | null>} the pool's maps rated after mods (maps not rated yet
 *          are left out and counted in pending), tiebreakers reserved; null when it isn't theirs
 */
export const loadPoolInputs = async (ownerId: number, id: string): Promise<PoolInputs | null> => {
  const filter = ObjectId.isValid(id)
    ? { ownerId, _id: { $in: [new ObjectId(id), id] } }
    : { ownerId, _id: id };
  const pool = parse(
    await (await connectedDb())
      .collection(SAVED_POOLS_COLLECTION)
      .findOne(filter as object, { maxTimeMS: QUERY_TIME_MS }),
  );
  if (!pool) return null;
  const wants = pool.maps.map((m) => {
    const mods = modAcronyms(m.mods).map((acronym) => ({ acronym }));
    return { slot: m.slot, key: demandKey(m.beatmapId, mods), beatmapId: m.beatmapId, mods };
  });
  const { found } = await getDemands(wants.map((w) => ({ ...w, checksum: null })));
  const inputs = wants.flatMap((w): FitInput[] => {
    const row = found.get(w.key);
    return row
      ? [
          {
            key: w.slot,
            map: row.map,
            mods: w.mods.map((m) => m.acronym),
            ...(row.shape ? { shape: row.shape } : {}),
          },
        ]
      : [];
  });
  return {
    id: pool.id,
    name: pool.name,
    slots: pool.maps.map((m) => m.slot),
    inputs,
    reserved: pool.maps.map((m) => m.slot).filter(isReserved),
    pending: pool.maps.length - inputs.length,
  };
};
