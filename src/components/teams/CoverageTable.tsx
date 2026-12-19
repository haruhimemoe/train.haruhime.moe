/**
 * @file src/components/teams/CoverageTable.tsx
 * @desc Team coverage from teamProfile: per skill the best rating, who holds it, the team average and whether it is a weak spot; then the best stars per mod and who set them.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { BUCKETS, type TeamProfile } from "@haruhimemoe/analysis";
import { Badge, ModBadge, Table, TBody, Td, Text, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { BUCKET_COPY, SKILL_COPY } from "@/constants/profile";
import { fixed } from "@/utils/format";

/** The team's coverage. */
export type CoverageTableProps = { coverage: TeamProfile };

/** A skill's display name, or its key when the copy has none. */
const skillLabel = (skill: string): string =>
  SKILL_COPY[skill as keyof typeof SKILL_COPY]?.name ?? skill;

/**
 * @function CoverageTable
 * @param props {CoverageTableProps} the coverage
 * @returns {Promise<JSX.Element>} the skill table, the weak-spot note and the mod table
 */
export const CoverageTable = async ({ coverage }: CoverageTableProps) => {
  const t = await getTranslations("train.teams.coverage");
  const buckets = BUCKETS.filter((b) => coverage.buckets[b]);
  return (
    <div className="flex flex-col gap-4">
      <Table caption={t("title")} hideCaption scrollLabel={t("title")}>
        <THead>
          <tr>
            <Th>{t("skill")}</Th>
            <Th numeric>{t("best")}</Th>
            <Th>{t("holder")}</Th>
            <Th numeric>{t("mean")}</Th>
            <Th>
              <span className="sr-only">{t("weak")}</span>
            </Th>
          </tr>
        </THead>
        <TBody>
          {(Object.keys(coverage.skills) as (keyof TeamProfile["skills"])[]).map((skill) => {
            const read = coverage.skills[skill];
            return (
              <tr key={skill}>
                <Th scope="row">{skillLabel(skill)}</Th>
                <Td numeric>{fixed(read.best)}</Td>
                <Td>{read.holder || "-"}</Td>
                <Td numeric>{fixed(read.mean)}</Td>
                <Td>
                  {coverage.weak.includes(skill) ? <Badge tone="warning">{t("weak")}</Badge> : null}
                </Td>
              </tr>
            );
          })}
        </TBody>
      </Table>
      <Text size="sm" tone="muted">
        {coverage.weak.length > 0 ? t("weakNote") : t("noWeak")}
      </Text>
      {buckets.length > 0 ? (
        <Table caption={t("buckets")} hideCaption scrollLabel={t("buckets")}>
          <THead>
            <tr>
              <Th>{t("bucket")}</Th>
              <Th numeric>{t("stars")}</Th>
              <Th>{t("holder")}</Th>
            </tr>
          </THead>
          <TBody>
            {buckets.map((bucket) => (
              <tr key={bucket}>
                <Th scope="row">
                  <span className="inline-flex items-center gap-2">
                    <ModBadge mod={bucket} />
                    <span className="font-normal">{BUCKET_COPY[bucket]}</span>
                  </span>
                </Th>
                <Td numeric>{fixed(coverage.buckets[bucket]?.best ?? 0)}</Td>
                <Td>{coverage.buckets[bucket]?.holder ?? "-"}</Td>
              </tr>
            ))}
          </TBody>
        </Table>
      ) : null}
    </div>
  );
};
