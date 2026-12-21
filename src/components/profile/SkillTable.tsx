/**
 * @file src/components/profile/SkillTable.tsx
 * @desc The skill table: grouped by tier (mechanics, reading, tourney), per skill its index (0 to 100, when known), rating, peak, spread, outliers left out, confidence, and the player's own rating when they gave one.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import type { SKILLS, SkillIndex, SkillRead } from "@haruhimemoe/analysis";
import { Table, TBody, Td, Text, THead, Th } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { SKILL_COPY, SKILL_TABLE_NOTE } from "@/constants/profile";
import { confidenceLabel, fixed, percent } from "@/utils/format";
import { skillsByTier } from "@/utils/skill-index";

/** The profile's skill reads and, when known, its skill index (0 to 100). */
export type SkillTableProps = {
  skills: Readonly<Record<(typeof SKILLS)[number], SkillRead>>;
  index?: SkillIndex | null;
};

/**
 * @function SkillTable
 * @param props {SkillTableProps} the reads
 * @returns {JSX.Element} one row per skill, then what the columns mean
 */
export const SkillTable = ({ skills, index = null }: SkillTableProps) => {
  const t = useTranslations("train.index");
  const columns = index ? 8 : 7;
  return (
    <div className="flex flex-col gap-2">
      <Table caption="Skills" hideCaption scrollLabel="Skills">
        <THead>
          <tr>
            <Th>Skill</Th>
            {index ? <Th numeric>Index</Th> : null}
            <Th numeric>Rating</Th>
            <Th numeric>Peak</Th>
            <Th numeric>Spread</Th>
            <Th numeric>Left out</Th>
            <Th>Confidence</Th>
            <Th>You said</Th>
          </tr>
        </THead>
        <TBody>
          {skillsByTier().map(({ tier, skills: group }) => (
            <Fragment key={tier}>
              <tr>
                <Th scope="colgroup" colSpan={columns}>
                  {t(`tiers.${tier}`)}
                  {tier === "tourney" ? (
                    <span className="block font-normal text-c3 text-xs">{t("tourneyNote")}</span>
                  ) : null}
                </Th>
              </tr>
              {group.map((skill) => {
                const read = skills[skill];
                return (
                  <tr key={skill}>
                    <Th scope="row" className="min-w-48">
                      <span className="block">{SKILL_COPY[skill].name}</span>
                      <span className="block font-normal text-c3 text-xs">
                        {SKILL_COPY[skill].from}
                      </span>
                    </Th>
                    {index ? (
                      <Td numeric className="font-bold text-c1">
                        {index.skills[skill]?.index ?? "-"}
                      </Td>
                    ) : null}
                    <Td numeric>{fixed(read.rating)}</Td>
                    <Td numeric>{fixed(read.peak)}</Td>
                    <Td numeric>{read.samples >= 4 ? percent(read.spread) : "-"}</Td>
                    <Td numeric>{read.outliers}</Td>
                    <Td className="whitespace-nowrap">{`${confidenceLabel(read.confidence)} (${read.samples} scores)`}</Td>
                    <Td>{read.claim ?? "-"}</Td>
                  </tr>
                );
              })}
            </Fragment>
          ))}
        </TBody>
      </Table>
      <Text size="sm" tone="muted">
        {SKILL_TABLE_NOTE}
      </Text>
    </div>
  );
};
