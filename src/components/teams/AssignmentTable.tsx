/**
 * @file src/components/teams/AssignmentTable.tsx
 * @desc Who should play each pool map, from assignPlayers: the slot, the chosen players and their mean load.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { Assignment } from "@haruhimemoe/analysis";
import { Table, TBody, Td, Text, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { percent } from "@/utils/format";

/** The assignments, in pool order. */
export type AssignmentTableProps = { assignments: readonly Assignment[] };

/**
 * @function AssignmentTable
 * @param props {AssignmentTableProps} the assignments
 * @returns {Promise<JSX.Element>} one row per map, then what load means
 */
export const AssignmentTable = async ({ assignments }: AssignmentTableProps) => {
  const t = await getTranslations("train.teams");
  return (
    <div className="flex flex-col gap-2">
      <Table caption={t("pool.title")} hideCaption scrollLabel={t("pool.title")}>
        <THead>
          <tr>
            <Th>{t("assign.slot")}</Th>
            <Th>{t("assign.players")}</Th>
            <Th numeric>{t("assign.load")}</Th>
          </tr>
        </THead>
        <TBody>
          {assignments.map((a) => (
            <tr key={a.key}>
              <Th scope="row">{a.key}</Th>
              <Td>{a.players.join(", ") || "-"}</Td>
              <Td numeric className={a.load > 1 ? "text-warning" : ""}>
                {percent(a.load)}
              </Td>
            </tr>
          ))}
        </TBody>
      </Table>
      <Text size="sm" tone="muted">
        {t("assign.note")}
      </Text>
    </div>
  );
};
