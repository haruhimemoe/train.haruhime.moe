/**
 * @file src/utils/period-calendar.ts
 * @desc A training period's month grid (weeks from Monday, cells shaded by minutes played),
 *       its totals and how its minutes split by focus.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { addDays, daysBetween } from "@/utils/streaks";

/** One day in the grid. level is 0 (nothing) to 4 (the period's busiest day). */
export type CalendarDay = { day: string; minutes: number; sessions: number; level: number };

/** One month: its YYYY-MM key and weeks of 7 cells, null outside the month or the period. */
export type CalendarMonth = { month: string; weeks: (CalendarDay | null)[][] };

/** The minutes and session count on one day. */
export type DayTotal = { minutes: number; sessions: number };

/** The least a session needs to say about itself here. */
type Logged = { date: string; minutes: number; focus: string };

/**
 * @function dayTotals
 * @param sessions {readonly Logged[]} the sessions
 * @returns {Map<string, DayTotal>} minutes and sessions per day
 */
export const dayTotals = (sessions: readonly Logged[]): Map<string, DayTotal> => {
  const totals = new Map<string, DayTotal>();
  for (const s of sessions) {
    const t = totals.get(s.date) ?? { minutes: 0, sessions: 0 };
    totals.set(s.date, { minutes: t.minutes + s.minutes, sessions: t.sessions + 1 });
  }
  return totals;
};

/**
 * @function level
 * @param minutes {number} minutes on a day
 * @param max {number} the busiest day's minutes
 * @returns {number} 0 for none, else 1 to 4 by quarter of the busiest day
 */
export const level = (minutes: number, max: number): number =>
  minutes <= 0 || max <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((minutes / max) * 4)));

const weekday = (day: string): number => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

/**
 * @function calendarMonths
 * @param start {string} the period's first day
 * @param end {string} its last day
 * @param totals {Map<string, DayTotal>} minutes per day
 * @returns {CalendarMonth[]} one grid per month the period touches
 */
export const calendarMonths = (
  start: string,
  end: string,
  totals: Map<string, DayTotal>,
): CalendarMonth[] => {
  const max = Math.max(0, ...[...totals.values()].map((t) => t.minutes));
  const months: CalendarMonth[] = [];
  let cursor = `${start.slice(0, 7)}-01`;
  while (cursor <= end) {
    const month = cursor.slice(0, 7);
    const cells: (CalendarDay | null)[] = Array.from({ length: weekday(cursor) }, () => null);
    for (let day = cursor; day.slice(0, 7) === month; day = addDays(day, 1)) {
      const inside = day >= start && day <= end;
      const t = totals.get(day) ?? { minutes: 0, sessions: 0 };
      cells.push(inside ? { day, ...t, level: level(t.minutes, max) } : null);
    }
    while (cells.length % 7) cells.push(null);
    const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
    months.push({ month, weeks });
    const [y, m] = month.split("-").map(Number) as [number, number];
    cursor = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  }
  return months;
};

/** A period's totals. */
export type PeriodTotals = {
  minutes: number;
  sessions: number;
  days: number;
  focus: { focus: string; minutes: number; share: number }[];
};

/**
 * @function periodTotals
 * @param sessions {readonly Logged[]} the sessions
 * @returns {PeriodTotals} minutes, sessions, days played and minutes per focus, most first
 */
export const periodTotals = (sessions: readonly Logged[]): PeriodTotals => {
  const minutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const byFocus = new Map<string, number>();
  for (const s of sessions) byFocus.set(s.focus, (byFocus.get(s.focus) ?? 0) + s.minutes);
  const focus = [...byFocus]
    .map(([f, m]) => ({ focus: f, minutes: m, share: minutes ? m / minutes : 0 }))
    .sort((a, b) => b.minutes - a.minutes || a.focus.localeCompare(b.focus));
  return { minutes, sessions: sessions.length, days: dayTotals(sessions).size, focus };
};

/**
 * @function daysLeft
 * @param end {string} the period's last day
 * @param today {string} today
 * @returns {number} days left including today, 0 once it has ended
 */
export const daysLeft = (end: string, today: string): number =>
  Math.max(0, daysBetween(today, end) + 1);
