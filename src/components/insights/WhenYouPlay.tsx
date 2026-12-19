/**
 * @file src/components/insights/WhenYouPlay.tsx
 * @desc When and what the player plays: the weekday by hour grid, plays per week (or month),
 *       mod use, star and length histograms and top mappers.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import type { Frequency } from "@haruhimemoe/analysis";
import { Card, Text } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { BarChart } from "@/components/insights/BarChart";
import { Heatmap } from "@/components/insights/Heatmap";
import { ModShare } from "@/components/insights/ModShare";
import { lengthBars, type PlayBars } from "@/utils/chart-bins";

/** The frequency, plays per week or month, the zone they were counted in and the play count. */
export type WhenYouPlayProps = {
  frequency: Frequency;
  activity: PlayBars;
  timeZone: string;
  plays: number;
};

/**
 * @function WhenYouPlay
 * @param props {WhenYouPlayProps} the frequency, its zone and how many plays it covers
 * @returns {JSX.Element} the "When you play" card
 */
export const WhenYouPlay = ({ frequency, activity, timeZone, plays }: WhenYouPlayProps) => {
  const t = useTranslations("train.insights.play");
  const c = useTranslations("train.charts");
  if (plays === 0)
    return (
      <Card title={t("title")}>
        <Text tone="muted">{t("empty")}</Text>
      </Card>
    );
  const weekly = activity.unit === "week";
  return (
    <Card title={t("title")} id="when-you-play">
      <div className="flex flex-col gap-8">
        <Text size="sm" tone="muted">{`${t("zone", { zone: timeZone })} ${t("note")}`}</Text>
        <Heatmap grid={frequency.byWeekdayHour} />
        <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
          {activity.bars.length === 0 ? (
            <section className="flex flex-col gap-2">
              <h3 className="font-semibold text-c1 text-sm">{c("months")}</h3>
              <Text tone="muted">{c("noRecent")}</Text>
            </section>
          ) : (
            <BarChart
              title={weekly ? t("weeks") : c("months")}
              caption={
                weekly
                  ? c("weeksLabel", { count: activity.bars.length })
                  : c("monthsLabel", { count: activity.bars.length })
              }
              labelHeader={weekly ? t("week") : c("month")}
              countHeader={t("plays")}
              bars={activity.bars}
            />
          )}
          <ModShare shares={frequency.modShare} />
          <BarChart
            title={t("stars")}
            caption={t("starsLabel")}
            labelHeader={t("range")}
            countHeader={t("plays")}
            bars={frequency.stars.map((b) => ({
              label: `${b.from}-${b.to}*`,
              short: `${b.from}*`,
              count: b.count,
            }))}
          />
          <BarChart
            title={t("lengths")}
            caption={c("lengthsLabel")}
            labelHeader={t("range")}
            countHeader={t("plays")}
            bars={lengthBars(frequency.lengths, c("over"))}
          />
        </div>
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold text-c1 text-sm">{t("mappers")}</h3>
          {frequency.mappers.length === 0 ? (
            <Text tone="muted">{t("noMappers")}</Text>
          ) : (
            <ol className="grid gap-x-8 gap-y-1 text-c2 text-sm sm:grid-cols-2">
              {frequency.mappers.map((m, i) => (
                <li key={m.name} className="flex items-baseline gap-2">
                  <span className="w-5 shrink-0 text-right text-c4 tabular-nums">{i + 1}</span>
                  <span className="truncate">{m.name}</span>
                  <span className="ml-auto shrink-0 text-c3 tabular-nums">
                    {t("count", { count: m.plays })}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </Card>
  );
};
