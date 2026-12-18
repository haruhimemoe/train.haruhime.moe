/**
 * @file src/utils/pool-text.ts
 * @desc Mappool import for training: pasted lines like "NM1 1234567" or "DT2 https://osu.ppy.sh/b/1234567"
 *       read into slots (bad lines reported by line number), a pools.haruhime.moe link or id read into
 *       its pool id, the mods each slot is played with, and pools.haruhime.moe's slots turned into ours.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { z } from "zod";

/** The slot groups a pool can have. FM is free mod, TB the tiebreaker. */
export const SLOT_GROUPS = ["NM", "HD", "HR", "DT", "FM", "TB"] as const;

/** One of SLOT_GROUPS. */
export type SlotGroup = (typeof SLOT_GROUPS)[number];

/** The most maps one pool may hold. */
export const MAX_POOL_MAPS = 40;

/** One map in a pool: its slot ("NM1", "TB"), group and beatmap id. */
export const PoolMapSchema = z.strictObject({
  slot: z.string().regex(/^(NM|HD|HR|DT|FM)([1-9]\d?)$|^TB\d?$/),
  beatmapId: z.number().int().positive().max(2_147_483_647),
});

/** One map in a pool. */
export type PoolMap = z.infer<typeof PoolMapSchema>;

/** A pool's maps, at least one and at most MAX_POOL_MAPS, each slot once. */
export const PoolMapsSchema = z
  .array(PoolMapSchema)
  .min(1)
  .max(MAX_POOL_MAPS)
  .refine((maps) => new Set(maps.map((m) => m.slot)).size === maps.length, "Each slot once.");

/** A line that couldn't be read, and why. */
export type PoolTextError = { line: number; reason: string };

/** What a paste read as. */
export type PoolText = { maps: PoolMap[]; errors: PoolTextError[] };

const LINE = /^([a-z]{2})\s*(\d{0,2})[\s:.,-]+(.+)$/i;
const BEATMAP_LINK = /osu\.ppy\.sh\/(?:b|beatmaps)\/(\d+)|#osu\/(\d+)/i;

const beatmapIdOf = (text: string): number | null => {
  const raw = /^\d+$/.test(text) ? text : (BEATMAP_LINK.exec(text)?.slice(1).find(Boolean) ?? "");
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 && id <= 2_147_483_647 ? id : null;
};

const readLine = (text: string): PoolMap | string => {
  const match = LINE.exec(text);
  if (!match) return "Write it as a slot then a beatmap, like NM1 1234567.";
  const group = (match[1] ?? "").toUpperCase();
  if (!(SLOT_GROUPS as readonly string[]).includes(group)) return `${group} isn't a slot group.`;
  const number = match[2] ?? "";
  if (group !== "TB" && (number === "" || Number(number) < 1)) return "The slot needs a number.";
  const beatmapId = beatmapIdOf((match[3] ?? "").trim().split(/\s+/)[0] ?? "");
  if (!beatmapId) return "That isn't a beatmap id or link.";
  return { slot: `${group}${group === "TB" && number === "" ? "" : Number(number)}`, beatmapId };
};

/**
 * @function parsePoolText
 * @param text {string} the pasted pool, one map a line (blank lines and lines starting with # skipped)
 * @returns {PoolText} the maps read, and each bad line by its line number (a repeated slot, and maps
 *          past MAX_POOL_MAPS, are bad lines too)
 */
export const parsePoolText = (text: string): PoolText => {
  const maps: PoolMap[] = [];
  const errors: PoolTextError[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed.startsWith("#")) return;
    const read = readLine(trimmed);
    const line = i + 1;
    if (typeof read === "string") errors.push({ line, reason: read });
    else if (maps.some((m) => m.slot === read.slot)) {
      errors.push({ line, reason: `${read.slot} is there twice.` });
    } else if (maps.length >= MAX_POOL_MAPS) {
      errors.push({ line, reason: `A pool holds at most ${MAX_POOL_MAPS} maps.` });
    } else maps.push(read);
  });
  return { maps, errors };
};

/**
 * @function slotGroupOf
 * @param slot {string} a slot like "HD2" or "TB"
 * @returns {SlotGroup} its group
 */
export const slotGroupOf = (slot: string): SlotGroup => {
  const group = slot.slice(0, 2).toUpperCase();
  return (SLOT_GROUPS as readonly string[]).includes(group) ? (group as SlotGroup) : "NM";
};

/**
 * @function slotModOptions
 * @param slot {string} a slot
 * @returns {string[][]} the mods it can be played with: one choice for most groups, NM or HD for FM
 */
export const slotModOptions = (slot: string): string[][] => {
  const group = slotGroupOf(slot);
  if (group === "FM") return [[], ["HD"]];
  if (group === "HD" || group === "HR" || group === "DT") return [[group]];
  return [[]];
};

const POOLS_ID = /^[a-z0-9_-]{3,64}$/i;

/**
 * @function poolsIdOf
 * @param input {string} a pools.haruhime.moe link (https://pools.haruhime.moe/pools/built/<id>) or a bare id
 * @returns {string | null} the pool id, or null when it's neither
 */
export const poolsIdOf = (input: string): string | null => {
  const text = input.trim();
  if (POOLS_ID.test(text) && !/^\d+$/.test(text)) return text;
  try {
    const url = new URL(text);
    if (url.hostname !== "pools.haruhime.moe") return null;
    const last = url.pathname.split("/").filter(Boolean).at(-1) ?? "";
    return POOLS_ID.test(last) ? last : null;
  } catch {
    return null;
  }
};

/** A slot as pools.haruhime.moe sends it. */
export type PoolsSlot = { mod: string | null; index: number; beatmapId: number };

/**
 * @function fromPoolsSlots
 * @param slots {readonly PoolsSlot[]} a pools.haruhime.moe pool's slots
 * @returns {PoolText} our maps (slots in groups we don't train, like EZ, reported as errors with line 0)
 */
export const fromPoolsSlots = (slots: readonly PoolsSlot[]): PoolText => {
  const lines = slots.map((s) => `${s.mod ?? "NM"}${s.mod === "TB" ? "" : s.index} ${s.beatmapId}`);
  const read = parsePoolText(lines.join("\n"));
  return { maps: read.maps, errors: read.errors.map((e) => ({ ...e, line: 0 })) };
};
