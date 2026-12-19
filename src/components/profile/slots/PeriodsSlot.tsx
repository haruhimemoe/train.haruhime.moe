/**
 * @file src/components/profile/slots/PeriodsSlot.tsx
 * @desc The active training period on the player's own page: days left, streak and goal
 *       deltas, or a link to start one. Saves today's index snapshot on each visit to /me.
 *       Renders nothing on other players' pages.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Card, StatList, Text, TextLink } from "@haruhimemoe/ui";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import type { SlotProps } from "@/components/profile/slots/types";
import { getCurrentUser } from "@/lib/auth-session";
import { firstSnapshotFrom, recordVisit } from "@/services/index-snapshots";
import { listSessions } from "@/services/period-sessions";
import { activePeriod } from "@/services/periods";
import { daysLeft } from "@/utils/period-calendar";
import { goalDeltas, goalMessageKey } from "@/utils/period-goals";
import { resolveTimeZone } from "@/utils/play-times";
import { dayIn, streaks } from "@/utils/streaks";

const signed = (n: number | null): string =>
  n === null ? "?" : n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0";

/**
 * @function PeriodsSlot
 * @param props {SlotProps} the profile result and whether it is the player's own page
 * @returns {Promise<JSX.Element | null>} the active period card on the own page, else nothing
 */
export const PeriodsSlot = async ({ result, own }: SlotProps) => {
  if (!own || result.status === "busy" || result.status === "no-user") return null;
  const owner = await getCurrentUser();
  if (!owner || owner.osuId !== result.user.osuId) return null;
  const now = new Date();
  const today = dayIn(resolveTimeZone((await cookies()).get("tz")?.value), now);
  const [t, latest, period] = await Promise.all([
    getTranslations("train.periods"),
    recordVisit(owner.osuId, result, now),
    activePeriod(owner.osuId, today),
  ]);
  if (!period)
    return (
      <Card title={t("slot.title")}>
        <Text size="sm" tone="muted">
          {t("slot.none")} <TextLink href="/training/periods">{t("slot.start")}</TextLink>
        </Text>
      </Card>
    );
  const [sessions, firstInPeriod] = await Promise.all([
    listSessions(owner.osuId, period.id),
    period.startIndex
      ? null
      : firstSnapshotFrom(owner.osuId, new Date(`${period.start}T00:00:00Z`)),
  ]);
  const streak = streaks(
    sessions.map((s) => s.date),
    today,
  );
  const deltas = goalDeltas(period.goals, period.startIndex ?? firstInPeriod, latest);
  return (
    <Card title={t("slot.title")}>
      <div className="flex flex-col gap-3">
        <TextLink href={`/training/periods/${period.id}`}>
          {t("slot.open", { name: period.name })}
        </TextLink>
        <Text size="sm">
          {`${t("slot.left", { count: daysLeft(period.end, today) })}. ${t("slot.streak", { count: streak.current })}.`}
        </Text>
        <StatList
          items={deltas.map((d) => ({
            key: d.goal,
            label: t(goalMessageKey(d.goal) as "other"),
            value: d.now === null ? t("goals.unknown") : `${d.now} (${signed(d.delta)})`,
          }))}
        />
      </div>
    </Card>
  );
};
