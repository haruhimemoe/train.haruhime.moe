/**
 * @file src/app/training/periods/[id]/page.tsx
 * @desc /training/periods/<id>: one of the signed-in player's training periods. Goal changes in
 *       skill index, the numbers so far, a session calendar, the session log form and list, and
 *       the period's own edit and delete. One profile lookup per view (it saves today's index
 *       snapshot). 404 for another player's period. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Card, Disclosure, PageHeader, TextLink } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { DeleteButton } from "@/components/periods/DeleteButton";
import { GoalDeltas } from "@/components/periods/GoalDeltas";
import { PeriodForm } from "@/components/periods/PeriodForm";
import { PeriodSummary } from "@/components/periods/PeriodSummary";
import { SessionCalendar } from "@/components/periods/SessionCalendar";
import { SessionForm } from "@/components/periods/SessionForm";
import { SessionList } from "@/components/periods/SessionList";
import { requireUser } from "@/lib/auth-session";
import { loadProfileWithSamples } from "@/lib/profile-request";
import { listSessions } from "@/services/period-sessions";
import { buildPeriodView } from "@/services/period-view";
import { getPeriod } from "@/services/periods";
import { listPools } from "@/services/training-pools";
import { resolveTimeZone } from "@/utils/play-times";
import { dayIn } from "@/utils/streaks";

type Props = { params: Promise<{ id: string }> };

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Training period", robots: { index: false } };

/**
 * @function PeriodPage
 * @param props {Props} the period id
 * @returns {Promise<JSX.Element>} the period
 */
export default async function PeriodPage({ params }: Props) {
  const { id } = await params;
  const user = await requireUser(`/training/periods/${id}`);
  const period = await getPeriod(user.osuId, id);
  if (!period) notFound();
  const now = new Date();
  const today = dayIn(resolveTimeZone((await cookies()).get("tz")?.value), now);
  const [t, sessions, pools, result] = await Promise.all([
    getTranslations("train.periods"),
    listSessions(user.osuId, period.id),
    listPools(user.osuId),
    loadProfileWithSamples(user.osuId),
  ]);
  const view = await buildPeriodView(period, sessions, result, today, now);
  const pool = pools.find((p) => p._id === period.poolId);
  const lead = [
    t("dates", { start: period.start, end: period.end }),
    period.tournament,
    pool?.name,
  ].filter(Boolean);
  const defaultDate = today < period.start ? period.start : today > period.end ? period.end : today;
  return (
    <div className="flex flex-col gap-6">
      <TextLink href="/training/periods">{t("back")}</TextLink>
      <PageHeader title={period.name} lead={lead.join(" · ")} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t("goals.title")}>
          <GoalDeltas deltas={view.deltas} hadStart={view.hadStart} />
        </Card>
        <Card title={t("summary.title")}>
          <PeriodSummary totals={view.totals} streaks={view.streaks} daysLeft={view.daysLeft} />
        </Card>
      </div>
      <Card title={t("calendar.title")}>
        <SessionCalendar months={view.months} totals={view.days} />
      </Card>
      <Card title={t("session.title")}>
        <SessionForm period={period} defaultDate={defaultDate} />
      </Card>
      <Card title={t("session.list")}>
        <SessionList period={period} sessions={sessions} />
      </Card>
      <Disclosure summary={t("form.edit")}>
        <div className="flex flex-col gap-4 pt-2">
          <PeriodForm
            initial={{
              id: period.id,
              name: period.name,
              start: period.start,
              end: period.end,
              poolId: period.poolId ?? null,
              tournament: period.tournament ?? null,
              goals: period.goals,
            }}
            pools={pools.map((p) => ({ id: p._id, name: p.name }))}
            today={today}
          />
          <DeleteButton
            url={`/api/periods/${period.id}`}
            kind="period"
            question={period.name}
            then="/training/periods"
          />
        </div>
      </Disclosure>
    </div>
  );
}
