/**
 * @file src/components/periods/PeriodSummary.tsx
 * @desc A period's numbers: days left, current and longest streak, minutes, sessions and days
 *       played, then how the minutes split by focus.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Progress, SectionHeading, StatList, Text } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import type { PeriodTotals } from "@/utils/period-calendar";
import { goalMessageKey } from "@/utils/period-goals";
import type { Streaks } from "@/utils/streaks";

/** The totals, streaks and days left. */
export type PeriodSummaryProps = { totals: PeriodTotals; streaks: Streaks; daysLeft: number };

/**
 * @function PeriodSummary
 * @param props {PeriodSummaryProps} the numbers
 * @returns {Promise<JSX.Element>} the stat tiles and the focus split
 */
export const PeriodSummary = async ({ totals, streaks, daysLeft }: PeriodSummaryProps) => {
  const t = await getTranslations("train.periods");
  const days = (count: number) => t("summary.streakDays", { count });
  return (
    <div className="flex flex-col gap-4">
      <StatList
        variant="grid"
        columns={3}
        items={[
          { key: "left", label: t("summary.daysLeft"), value: daysLeft },
          { key: "current", label: t("summary.current"), value: days(streaks.current) },
          { key: "longest", label: t("summary.longest"), value: days(streaks.longest) },
          { key: "minutes", label: t("summary.minutes"), value: totals.minutes },
          { key: "sessions", label: t("summary.sessions"), value: totals.sessions },
          { key: "days", label: t("summary.days"), value: totals.days },
        ]}
      />
      <section className="flex flex-col gap-2" aria-labelledby="period-focus">
        <SectionHeading level={3} id="period-focus">
          {t("focus.title")}
        </SectionHeading>
        {totals.focus.length === 0 ? (
          <Text size="sm" tone="muted">
            {t("focus.empty")}
          </Text>
        ) : (
          <ul className="flex flex-col gap-3">
            {totals.focus.map((f) => (
              <li key={f.focus}>
                <Progress
                  label={t("focus.item", {
                    focus: t(goalMessageKey(f.focus) as "other"),
                    minutes: f.minutes,
                    share: Math.round(f.share * 100),
                  })}
                  value={f.share}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
