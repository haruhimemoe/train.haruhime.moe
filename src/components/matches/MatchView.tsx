/**
 * @file src/components/matches/MatchView.tsx
 * @desc A loaded match: its options, red and blue totals in team vs, the cost table, and how the chosen formula works (copied from @haruhimemoe/osu's match/cost.ts).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { OsuMatch } from "@haruhimemoe/osu/shapes";
import { Card, Notice, StatList, Text, TextLink } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { CostTable } from "@/components/matches/CostTable";
import { MatchOptions } from "@/components/matches/MatchOptions";
import { fixed } from "@/utils/format";
import { buildMatchReport, type ReportOptions } from "@/utils/match-report";

/** The match, whether it is over, and the options in use. */
export type MatchViewProps = { match: OsuMatch; finished: boolean; options: ReportOptions };

/**
 * @function MatchView
 * @param props {MatchViewProps} the match and options
 * @returns {Promise<JSX.Element>} the match's costs
 */
export const MatchView = async ({ match, finished, options }: MatchViewProps) => {
  const t = await getTranslations("train.scout.matches");
  const report = buildMatchReport(match, options);
  const teamLine = (side: "red" | "blue") => {
    const total = report.teams?.[side];
    if (!total) return "";
    return t("teamLine", {
      wins: total.wins,
      cost: fixed(total.meanCost),
      players: total.players,
    });
  };
  return (
    <div className="flex flex-col gap-6">
      <Text>
        <TextLink href={`https://osu.ppy.sh/mp/${match.id}`} rel="noopener">
          {t("onOsu")}
        </TextLink>
        {` · ${t("games", { count: report.games })}`}
      </Text>
      {finished ? null : <Notice tone="info">{t("inProgress")}</Notice>}
      <MatchOptions matchId={match.id} options={options} />
      {report.teams ? (
        <StatList
          items={[
            { label: t("red"), value: teamLine("red") },
            { label: t("blue"), value: teamLine("blue") },
          ]}
        />
      ) : null}
      <Card title={t("cost")}>
        {report.rows.length === 0 ? (
          <Text tone="muted">{t("noScores")}</Text>
        ) : (
          <CostTable report={report} />
        )}
      </Card>
      <Card title={t("howTitle")}>
        <div className="flex flex-col gap-2">
          <Text size="sm">{t(`formulas.${options.formula}`)}</Text>
          <Text size="sm" tone="muted">
            {t("warmupsNote")}
          </Text>
        </div>
      </Card>
    </div>
  );
};
