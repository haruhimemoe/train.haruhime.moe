/**
 * @file src/components/periods/GoalDeltas.tsx
 * @desc Each goal's skill index at the start of the period and now, and the change, as a table
 *       (a plus or minus sign carries the direction, not colour alone).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Notice, Table, TBody, Td, Text, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { type GoalDelta, goalMessageKey } from "@/utils/period-goals";

/** The deltas and whether the period had a start index. */
export type GoalDeltasProps = { deltas: readonly GoalDelta[]; hadStart: boolean };

const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

const TONE = (n: number): string => (n > 0 ? "text-h1" : n < 0 ? "text-c3" : "text-c2");

/**
 * @function GoalDeltas
 * @param props {GoalDeltasProps} the goal changes
 * @returns {Promise<JSX.Element>} the explanation and the table
 */
export const GoalDeltas = async ({ deltas, hadStart }: GoalDeltasProps) => {
  const t = await getTranslations("train.periods");
  const dash = t("goals.unknown");
  return (
    <div className="flex flex-col gap-3">
      <Text size="sm" tone="muted">
        {t("goals.lead")}
      </Text>
      {hadStart ? null : <Notice>{t("goals.noStart")}</Notice>}
      <Table caption={t("goals.title")} hideCaption scrollLabel={t("goals.title")}>
        <THead>
          <tr>
            <Th>{t("goals.goal")}</Th>
            <Th numeric>{t("goals.start")}</Th>
            <Th numeric>{t("goals.now")}</Th>
            <Th numeric>{t("goals.change")}</Th>
          </tr>
        </THead>
        <TBody>
          {deltas.map((d) => (
            <tr key={d.goal}>
              <Th scope="row">{t(goalMessageKey(d.goal) as "other")}</Th>
              <Td numeric>{d.start ?? dash}</Td>
              <Td numeric>{d.now ?? dash}</Td>
              <Td numeric>
                {d.delta === null ? (
                  dash
                ) : (
                  <span className={`font-semibold ${TONE(d.delta)}`}>{signed(d.delta)}</span>
                )}
              </Td>
            </tr>
          ))}
        </TBody>
      </Table>
    </div>
  );
};
