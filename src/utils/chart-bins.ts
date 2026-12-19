/**
 * @file src/utils/chart-bins.ts
 * @desc Re-binning for the profile charts: map length in whole minutes with a 10m+ bin, plays
 *       per week from the first week with a play (or per month when few weeks have any), and
 *       the busiest weekday and hour. Pure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { Bin, Frequency, PlayTimes } from "@haruhimemoe/analysis";

/** Minutes covered by single-minute bins; longer maps share the last bin. */
export const LENGTH_CAP_MINUTES = 10;

/** Fewer weeks with plays than this and plays are shown per month. */
export const MIN_WEEKS_WITH_PLAYS = 8;

/** The most months the monthly view shows. */
export const MAX_MONTHS = 12;

/** One bar: a full label for tables, a short one for the axis, and its count. */
export type CountBar = { label: string; short: string; count: number };

/**
 * @function lengthBars
 * @param bins {readonly Bin[]} playFrequency's lengths (60 second bins, from and to in seconds)
 * @param over {string} the last bin's label, e.g. "10m+"
 * @returns {CountBar[]} 0-1m up to 9-10m, then the over bin with every longer play
 */
export const lengthBars = (bins: readonly Bin[], over: string): CountBar[] => {
  const counts = new Array<number>(LENGTH_CAP_MINUTES + 1).fill(0);
  for (const b of bins) {
    const minute = Math.min(LENGTH_CAP_MINUTES, Math.max(0, Math.floor(b.from / 60)));
    counts[minute] = (counts[minute] ?? 0) + b.count;
  }
  return counts.map((count, m) =>
    m === LENGTH_CAP_MINUTES
      ? { label: over, short: over, count }
      : { label: `${m}-${m + 1}m`, short: `${m}m`, count },
  );
};

/** Plays per week or per month, oldest first. */
export type PlayBars = { unit: "week" | "month"; bars: CountBar[] };

const monthKey = (date: Date, timeZone: string): string | null => {
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${part("year")}-${part("month")}`;
};

const shiftMonth = (key: string, by: number): string => {
  const [y, m] = key.split("-").map(Number) as [number, number];
  const total = y * 12 + (m - 1) + by;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
};

/**
 * @function playBars
 * @param perWeek {Frequency["perWeek"]} playFrequency's weeks, oldest first
 * @param plays {PlayTimes} the same plays, for the monthly view
 * @param options {{ timeZone: string; now: Date }} the zone the weeks were counted in and now
 * @returns {PlayBars} weeks from the first one with a play when at least MIN_WEEKS_WITH_PLAYS
 *          have plays; else the last MAX_MONTHS months up to now, from the first with a play
 *          (no bars when none of them has one)
 */
export const playBars = (
  perWeek: Frequency["perWeek"],
  plays: PlayTimes,
  { timeZone, now }: { timeZone: string; now: Date },
): PlayBars => {
  if (perWeek.filter((w) => w.plays > 0).length >= MIN_WEEKS_WITH_PLAYS) {
    const first = perWeek.findIndex((w) => w.plays > 0);
    return {
      unit: "week",
      bars: perWeek
        .slice(first)
        .map((w) => ({ label: w.weekStart, short: w.weekStart.slice(5), count: w.plays })),
    };
  }
  const end = monthKey(now, timeZone) ?? "1970-01";
  const months = Array.from({ length: MAX_MONTHS }, (_, i) => shiftMonth(end, i - MAX_MONTHS + 1));
  const counts = new Map(months.map((m) => [m, 0]));
  for (const p of plays) {
    const key = monthKey(new Date(p.playedAt), timeZone);
    if (key && counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const first = months.findIndex((m) => (counts.get(m) ?? 0) > 0);
  if (first < 0) return { unit: "month", bars: [] };
  return {
    unit: "month",
    bars: months
      .slice(first)
      .map((m) => ({ label: m, short: m.slice(2), count: counts.get(m) ?? 0 })),
  };
};

/** The busiest weekday (0 is Monday) and hour, and its plays. */
export type Busiest = { day: number; hour: number; count: number };

/**
 * @function busiest
 * @param grid {readonly (readonly number[])[]} plays by weekday and hour, Monday first
 * @returns {Busiest | null} the cell with the most plays (the earliest on a tie), or null when empty
 */
export const busiest = (grid: readonly (readonly number[])[]): Busiest | null => {
  let best: Busiest | null = null;
  grid.forEach((row, day) => {
    row.forEach((count, hour) => {
      if (count > 0 && (!best || count > best.count)) best = { day, hour, count };
    });
  });
  return best;
};
