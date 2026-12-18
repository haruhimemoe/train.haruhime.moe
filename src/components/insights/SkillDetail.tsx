/**
 * @file src/components/insights/SkillDetail.tsx
 * @desc One skill in detail: tabs per skill (?skill=), the scores that drove its rating and its monthly trend.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { SKILLS, type Skill, type SkillDriver, type SkillTrendPoint } from "@haruhimemoe/analysis";
import { Card, LinkTabs, Table, TBody, Td, Text, THead, Th } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { TrendChart } from "@/components/insights/TrendChart";
import { SKILL_COPY } from "@/constants/profile";
import { dateOnly, fixed } from "@/utils/format";

/** A driver with what its row shows. */
export type DriverRow = SkillDriver & { name: string; playedAt: string };

/** The open skill, its drivers and its months. */
export type SkillDetailProps = {
  skill: Skill;
  drivers: readonly DriverRow[];
  trend: readonly SkillTrendPoint[];
};

/**
 * @function SkillDetail
 * @param props {SkillDetailProps} the open skill and its data
 * @returns {JSX.Element} the "Skills in detail" card
 */
export const SkillDetail = ({ skill, drivers, trend }: SkillDetailProps) => {
  const t = useTranslations("train.insights.skills");
  const name = SKILL_COPY[skill].name;
  return (
    <Card title={t("title")} id="skills-in-detail">
      <div className="flex flex-col gap-4">
        <LinkTabs
          label={t("tabs")}
          items={SKILLS.map((s) => ({
            href: `?skill=${s}#skills-in-detail`,
            label: SKILL_COPY[s].name,
            current: s === skill,
          }))}
        />
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold text-c1 text-sm">{t("drivers")}</h3>
          {drivers.length === 0 ? (
            <Text tone="muted">{t("noDrivers")}</Text>
          ) : (
            <Table caption={`${name}: ${t("drivers")}`} hideCaption scrollLabel={t("drivers")}>
              <THead>
                <tr>
                  <Th>{t("map")}</Th>
                  <Th>{t("mods")}</Th>
                  <Th numeric>{t("value")}</Th>
                  <Th>{t("played")}</Th>
                </tr>
              </THead>
              <TBody>
                {drivers.map((d) => (
                  <tr key={d.scoreId}>
                    <Td>
                      <a
                        className="text-c1 hover:underline"
                        href={`https://osu.ppy.sh/beatmaps/${d.beatmapId}`}
                      >
                        {d.name}
                      </a>
                    </Td>
                    <Td>{d.mods.length > 0 ? d.mods.join("") : "NM"}</Td>
                    <Td numeric>{fixed(d.value)}</Td>
                    <Td>{dateOnly(d.playedAt)}</Td>
                  </tr>
                ))}
              </TBody>
            </Table>
          )}
          <Text size="sm" tone="muted">
            {t("driversNote")}
          </Text>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold text-c1 text-sm">{t("trend")}</h3>
          {trend.length < 2 ? (
            <Text tone="muted">{t("noTrend")}</Text>
          ) : (
            <TrendChart
              points={trend}
              label={t("trendLabel", { skill: name, count: trend.length })}
              monthHeader={t("month")}
              valueHeader={t("value")}
              scoresHeader={t("scores")}
            />
          )}
          <Text size="sm" tone="muted">
            {t("trendNote")}
          </Text>
        </section>
      </div>
    </Card>
  );
};
