/**
 * @file src/utils/play-times.ts
 * @desc Insights helpers: a profile's samples as PlayTimes (mapper from the score rows), the time zone from the tz cookie, and the heatmap shade step. Pure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { type PlayTimes, type Sample, SKILLS, type Skill } from "@haruhimemoe/analysis";

/** The parts of a score row toPlayTimes reads. */
export type MapperRow = { scoreId: number; mapper: string };

/**
 * @function toPlayTimes
 * @param samples {readonly Sample[]} the profile's samples
 * @param rows {readonly MapperRow[]} the score rows (mapper per scoreId)
 * @returns {PlayTimes} one play per sample, with its mapper when the row has one
 */
export const toPlayTimes = (samples: readonly Sample[], rows: readonly MapperRow[]): PlayTimes => {
  const mappers = new Map(rows.map((r) => [r.scoreId, r.mapper]));
  return samples.map((s) => {
    const mapper = mappers.get(s.scoreId);
    return {
      playedAt: s.playedAt,
      mods: [...s.mods],
      stars: s.map.stars,
      lengthSec: s.map.lengthSec,
      beatmapId: s.beatmapId,
      ...(mapper ? { mapper } : {}),
    };
  });
};

/**
 * @function resolveTimeZone
 * @param value {string | undefined} the tz cookie
 * @returns {string} the IANA zone when Intl knows it, else "UTC"
 */
export const resolveTimeZone = (value: string | undefined): string => {
  if (!value || value.length > 64) return "UTC";
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
};

/**
 * @function skillParam
 * @param value {string | undefined} the ?skill= value
 * @returns {Skill} that skill, or aim when it isn't one
 */
export const skillParam = (value: string | undefined): Skill =>
  (SKILLS as readonly string[]).includes(value ?? "") ? (value as Skill) : "aim";

/**
 * @function level
 * @param count {number} a cell's count
 * @param max {number} the largest count
 * @returns {number} 0 for none, else 1 to 4 by its share of max
 */
export const level = (count: number, max: number): number =>
  count <= 0 || max <= 0 ? 0 : Math.min(4, Math.ceil((count / max) * 4));
