/**
 * @file src/components/matches/CostTable.tsx
 * @desc The match cost table: one row per player, highest cost first, with team (team vs) or maps won (head to head).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { userUrl } from "@haruhimemoe/osu/shapes";
import { Badge, Table, TBody, Td, TextLink, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { fixed } from "@/utils/format";
import type { MatchReport } from "@/utils/match-report";

/** The report to show. */
export type CostTableProps = { report: MatchReport };

/**
 * @function CostTable
 * @param props {CostTableProps} the report
 * @returns {Promise<JSX.Element>} the table
 */
export const CostTable = async ({ report }: CostTableProps) => {
  const t = await getTranslations("train.scout.matches");
  return (
    <Table caption={t("cost")} hideCaption scrollLabel={t("cost")}>
      <THead>
        <tr>
          <Th>{t("player")}</Th>
          {report.team ? <Th>{t("team")}</Th> : <Th numeric>{t("wins")}</Th>}
          <Th numeric>{t("played")}</Th>
          <Th numeric>{t("cost")}</Th>
        </tr>
      </THead>
      <TBody>
        {report.rows.map((row) => (
          <tr key={row.userId}>
            <Th scope="row">
              <TextLink href={userUrl(row.userId)} rel="noopener">
                {row.name}
              </TextLink>
            </Th>
            {report.team ? (
              <Td>
                {row.team ? (
                  <Badge tone={row.team === "red" ? "warning" : "accent"}>{t(row.team)}</Badge>
                ) : (
                  "-"
                )}
              </Td>
            ) : (
              <Td numeric>{row.wins}</Td>
            )}
            <Td numeric>{row.played}</Td>
            <Td numeric>{fixed(row.cost)}</Td>
          </tr>
        ))}
      </TBody>
    </Table>
  );
};
