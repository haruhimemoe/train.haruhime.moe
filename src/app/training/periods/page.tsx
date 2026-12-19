/**
 * @file src/app/training/periods/page.tsx
 * @desc /training/periods: the signed-in player's training periods and the form for a new one.
 *       Signed out: the hub's sign-in, back here. Never indexed. No osu! calls.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Card, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { PeriodForm } from "@/components/periods/PeriodForm";
import { PeriodList } from "@/components/periods/PeriodList";
import { requireUser } from "@/lib/auth-session";
import { listPeriods } from "@/services/periods";
import { listPools } from "@/services/training-pools";
import { resolveTimeZone } from "@/utils/play-times";
import { dayIn } from "@/utils/streaks";

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Training periods", robots: { index: false } };

/**
 * @function PeriodsPage
 * @returns {Promise<JSX.Element>} the period list and the new period form
 */
export default async function PeriodsPage() {
  const user = await requireUser("/training/periods");
  const today = dayIn(resolveTimeZone((await cookies()).get("tz")?.value), new Date());
  const [t, periods, pools] = await Promise.all([
    getTranslations("train.periods"),
    listPeriods(user.osuId),
    listPools(user.osuId),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} lead={t("lead")} />
      <Card title={t("yours")}>
        <PeriodList periods={periods} today={today} />
      </Card>
      <Card title={t("create")}>
        <PeriodForm pools={pools.map((p) => ({ id: p._id, name: p.name }))} today={today} />
      </Card>
    </div>
  );
}
