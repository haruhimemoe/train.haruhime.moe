/**
 * @file src/utils/streaks.ts
 * @desc Calendar-day math for training periods on YYYY-MM-DD strings (UTC arithmetic, so DST
 *       never shifts a day), today in a time zone, and session streaks: the longest run of
 *       consecutive days with a session and the run still going today (or ending yesterday).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

const DAY_MS = 24 * 60 * 60 * 1000;

const toUtc = (day: string): number => Date.parse(`${day}T00:00:00Z`);

const fromUtc = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/**
 * @function isDay
 * @param value {string} a string
 * @returns {boolean} true for a YYYY-MM-DD date that exists (no 2026-02-30)
 */
export const isDay = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && fromUtc(toUtc(value)) === value;

/**
 * @function addDays
 * @param day {string} a YYYY-MM-DD date
 * @param n {number} days to add (negative goes back)
 * @returns {string} the date n days on
 */
export const addDays = (day: string, n: number): string => fromUtc(toUtc(day) + n * DAY_MS);

/**
 * @function daysBetween
 * @param from {string} a YYYY-MM-DD date
 * @param to {string} another
 * @returns {number} whole days from one to the other (negative when to is earlier)
 */
export const daysBetween = (from: string, to: string): number =>
  Math.round((toUtc(to) - toUtc(from)) / DAY_MS);

/**
 * @function dayIn
 * @param timeZone {string} an IANA zone
 * @param at {Date} an instant
 * @returns {string} the calendar date there, YYYY-MM-DD
 */
export const dayIn = (timeZone: string, at: Date): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);

/** Current and longest streak, in days. */
export type Streaks = { current: number; longest: number };

/**
 * @function streaks
 * @param days {readonly string[]} days with a session (any order, repeats allowed)
 * @param today {string} today, YYYY-MM-DD
 * @returns {Streaks} the longest run of consecutive days, and the run ending today, or
 *          yesterday when today has no session yet; days after today are ignored
 */
export const streaks = (days: readonly string[], today: string): Streaks => {
  const sorted = [...new Set(days)].filter((d) => d <= today).sort();
  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of sorted) {
    run = previous !== null && daysBetween(previous, day) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  const last = sorted.at(-1);
  const alive = last !== undefined && daysBetween(last, today) <= 1;
  return { current: alive ? run : 0, longest };
};
