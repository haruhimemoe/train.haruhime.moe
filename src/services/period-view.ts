/**
 * @file src/services/period-view.ts
 * @desc Everything a period page shows, from one period, its sessions and the player's profile
 *       (already loaded by the page): saves today's index snapshot, then the calendar, totals,
 *       streaks, days left and goal deltas from the period's start index (or its first
 *       snapshot) to now (or the latest snapshot when osu! was busy).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import "server-only";
import { firstSnapshotFrom, latestSnapshot, recordVisit } from "@/services/index-snapshots";
import type { Session } from "@/services/period-sessions";
import type { Period } from "@/services/periods";
import type { ProfileWithSamples } from "@/services/profile";
import {
  type CalendarMonth,
  calendarMonths,
  type DayTotal,
  daysLeft,
  dayTotals,
  type PeriodTotals,
  periodTotals,
} from "@/utils/period-calendar";
import { type GoalDelta, goalDeltas } from "@/utils/period-goals";
import { type Streaks, streaks } from "@/utils/streaks";

/** A period page's numbers. */
export type PeriodView = {
  months: CalendarMonth[];
  days: Map<string, DayTotal>;
  totals: PeriodTotals;
  streaks: Streaks;
  daysLeft: number;
  deltas: GoalDelta[];
  hadStart: boolean;
};

/**
 * @function buildPeriodView
 * @param period {Period} the period
 * @param sessions {readonly Session[]} its sessions
 * @param result {ProfileWithSamples} the owner's profile now
 * @param today {string} today in the player's zone
 * @param now {Date} the time
 * @returns {Promise<PeriodView>} the page's numbers
 */
export const buildPeriodView = async (
  period: Period,
  sessions: readonly Session[],
  result: ProfileWithSamples,
  today: string,
  now: Date,
): Promise<PeriodView> => {
  const [visit, first] = await Promise.all([
    recordVisit(period.ownerId, result, now),
    period.startIndex
      ? null
      : firstSnapshotFrom(period.ownerId, new Date(`${period.start}T00:00:00Z`)),
  ]);
  const latest = visit ?? (await latestSnapshot(period.ownerId));
  const days = dayTotals(sessions);
  return {
    months: calendarMonths(period.start, period.end, days),
    days,
    totals: periodTotals(sessions),
    streaks: streaks(
      sessions.map((s) => s.date),
      today,
    ),
    daysLeft: daysLeft(period.end, today < period.start ? period.start : today),
    deltas: goalDeltas(period.goals, period.startIndex ?? first, latest),
    hadStart: period.startIndex !== null,
  };
};
