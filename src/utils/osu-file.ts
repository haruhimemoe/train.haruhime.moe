/**
 * @file src/utils/osu-file.ts
 * @desc Reads what rosu-pp doesn't give from a .osu file: how long the map plays, from its first
 *       hit object to its last (spinner and hold ends included). Pure, so it's unit tested.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

/** Hit object type bits: spinner (8) and osu!mania hold (128) carry an end time. */
const SPINNER = 8;
const HOLD = 128;

/**
 * @function playSeconds
 * @param text {string} a .osu file's text
 * @param clockRate {number} the mods' clock rate (1.5 for DT), above 0
 * @returns {number} seconds from the first hit object to the last at that rate; 0 when the file
 *          has no readable hit objects
 */
export const playSeconds = (text: string, clockRate = 1): number => {
  const start = text.indexOf("[HitObjects]");
  if (start < 0 || !(clockRate > 0)) return 0;
  let first = Number.POSITIVE_INFINITY;
  let last = Number.NEGATIVE_INFINITY;
  for (const line of text.slice(start + "[HitObjects]".length).split(/\r?\n/)) {
    if (line.startsWith("[")) break;
    const parts = line.split(",");
    const time = Number(parts[2]);
    const type = Number(parts[3]);
    if (parts.length < 5 || !Number.isFinite(time) || !Number.isFinite(type)) continue;
    let end = time;
    if (type & SPINNER) end = Number(parts[5]);
    else if (type & HOLD) end = Number(parts[5]?.split(":")[0]);
    first = Math.min(first, time);
    last = Math.max(last, Number.isFinite(end) ? end : time);
  }
  return Number.isFinite(first) ? Math.max(0, last - first) / 1000 / clockRate : 0;
};
