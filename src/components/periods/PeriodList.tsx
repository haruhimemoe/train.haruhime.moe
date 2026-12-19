/**
 * @file src/components/periods/PeriodList.tsx
 * @desc The player's training periods as a table: name, dates, running or not, and goals.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Badge, EmptyState, Table, TBody, Td, TextLink, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import type { Period } from "@/services/periods";
import { goalMessageKey } from "@/utils/period-goals";

/** The periods and today. */
export type PeriodListProps = { periods: readonly Period[]; today: string };

/**
 * @function periodStatus
 * @param period {Pick<Period, "start" | "end">} a period
 * @param today {string} today
 * @returns {"active" | "upcoming" | "ended"} where it is
 */
export const periodStatus = (
  period: Pick<Period, "start" | "end">,
  today: string,
): "active" | "upcoming" | "ended" =>
  today < period.start ? "upcoming" : today > period.end ? "ended" : "active";

const TONE = { active: "accent", upcoming: "neutral", ended: "neutral" } as const;

/**
 * @function PeriodList
 * @param props {PeriodListProps} the periods
 * @returns {Promise<JSX.Element>} a table of periods, or an empty note
 */
export const PeriodList = async ({ periods, today }: PeriodListProps) => {
  const t = await getTranslations("train.periods");
  if (periods.length === 0) return <EmptyState size="sm">{t("empty")}</EmptyState>;
  return (
    <Table caption={t("yours")} hideCaption scrollLabel={t("yours")}>
      <THead>
        <tr>
          <Th>{t("list.name")}</Th>
          <Th>{t("list.dates")}</Th>
          <Th>{t("list.status")}</Th>
          <Th>{t("list.goals")}</Th>
        </tr>
      </THead>
      <TBody>
        {periods.map((period) => {
          const status = periodStatus(period, today);
          return (
            <tr key={period.id}>
              <Th scope="row">
                <TextLink variant="plain" href={`/training/periods/${period.id}`}>
                  {period.name}
                </TextLink>
              </Th>
              <Td>{t("dates", { start: period.start, end: period.end })}</Td>
              <Td>
                <Badge tone={TONE[status]}>{t(`status.${status}`)}</Badge>
              </Td>
              <Td>{period.goals.map((g) => t(goalMessageKey(g) as "other")).join(", ")}</Td>
            </tr>
          );
        })}
      </TBody>
    </Table>
  );
};
