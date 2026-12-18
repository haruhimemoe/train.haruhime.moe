/**
 * @file src/components/insights/WhenYouPlay.tsx
 * @desc When and what the player plays: the weekday by hour grid, plays per week, mod use, star and length histograms and top mappers.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { Frequency } from "@haruhimemoe/analysis";
import { Card, Text } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { BarChart } from "@/components/insights/BarChart";
import { Heatmap } from "@/components/insights/Heatmap";
import { ModShare } from "@/components/insights/ModShare";

/** The frequency and the zone it was counted in. */
export type WhenYouPlayProps = { frequency: Frequency; timeZone: string; plays: number };

const minutes = (sec: number): string => `${Math.round(sec / 60)}m`;

/**
 * @function WhenYouPlay
 * @param props {WhenYouPlayProps} the frequency, its zone and how many plays it covers
 * @returns {JSX.Element} the "When you play" card
 */
export const WhenYouPlay = ({ frequency, timeZone, plays }: WhenYouPlayProps) => {
  const t = useTranslations("train.insights.play");
  if (plays === 0)
    return (
      <Card title={t("title")}>
        <Text tone="muted">{t("empty")}</Text>
      </Card>
    );
  return (
    <Card title={t("title")} id="when-you-play">
      <div className="flex flex-col gap-6">
        <Text size="sm" tone="muted">{`${t("zone", { zone: timeZone })} ${t("note")}`}</Text>
        <Heatmap grid={frequency.byWeekdayHour} />
        <div className="grid gap-6 md:grid-cols-2">
          <BarChart
            title={t("weeks")}
            caption={t("weeksLabel", { count: frequency.perWeek.length })}
            labelHeader={t("week")}
            countHeader={t("plays")}
            bars={frequency.perWeek.map((w) => ({ label: w.weekStart, count: w.plays }))}
          />
          <ModShare shares={frequency.modShare} />
          <BarChart
            title={t("stars")}
            caption={t("starsLabel")}
            labelHeader={t("range")}
            countHeader={t("plays")}
            bars={frequency.stars.map((b) => ({ label: `${b.from}*`, count: b.count }))}
          />
          <BarChart
            title={t("lengths")}
            caption={t("lengthsLabel")}
            labelHeader={t("range")}
            countHeader={t("plays")}
            bars={frequency.lengths.map((b) => ({
              label: `${minutes(b.from)}-${minutes(b.to)}`,
              count: b.count,
            }))}
          />
        </div>
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold text-c1 text-sm">{t("mappers")}</h3>
          {frequency.mappers.length === 0 ? (
            <Text tone="muted">{t("noMappers")}</Text>
          ) : (
            <ol className="grid gap-x-6 gap-y-1 text-c2 text-sm sm:grid-cols-2">
              {frequency.mappers.map((m) => (
                <li key={m.name} className="flex justify-between gap-2">
                  <span className="truncate">{m.name}</span>
                  <span className="text-c3 tabular-nums">{t("count", { count: m.plays })}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </Card>
  );
};
