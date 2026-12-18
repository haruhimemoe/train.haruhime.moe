/**
 * @file src/components/training/PoolFitView.tsx
 * @desc A pool fitted to a player: a table per slot group, a pending note while maps are rated, then the practice plan. Shared by saved pools and previews.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Card, Notice, Text } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { PracticePlanList } from "@/components/training/PracticePlanList";
import { SlotFitTable } from "@/components/training/SlotFitTable";
import type { PoolMapMeta } from "@/services/training-view";
import { SLOT_GROUPS, slotGroupOf } from "@/utils/pool-text";
import type { Practice } from "@/utils/practice";
import type { PoolFit } from "@/utils/training-fit";

/** The fit, the names, how many maps wait, and practice for a saved pool. */
export type PoolFitViewProps = {
  fit: PoolFit;
  metas: ReadonlyMap<number, PoolMapMeta>;
  pending: number;
  practice?: ReadonlyMap<number, Practice> | undefined;
};

/**
 * @function PoolFitView
 * @param props {PoolFitViewProps} the fitted pool
 * @returns {JSX.Element} the fit tables and the plan
 */
export const PoolFitView = ({ fit, metas, pending, practice }: PoolFitViewProps) => {
  const t = useTranslations("train.training");
  const groups = SLOT_GROUPS.map((g) => ({
    group: g,
    rows: fit.rows.filter((r) => slotGroupOf(r.slot) === g),
  })).filter((g) => g.rows.length > 0);
  return (
    <div className="flex flex-col gap-6">
      <Card title={t("fitTitle")}>
        <div className="flex flex-col gap-4">
          <Text size="sm" tone="muted">
            {t("fitLead")}
          </Text>
          {pending > 0 ? <Notice>{t("pending", { count: pending })}</Notice> : null}
          {groups.map((g) => (
            <SlotFitTable
              key={g.group}
              group={g.group}
              rows={g.rows}
              metas={metas}
              practice={practice}
            />
          ))}
          {groups.some((g) => g.group === "FM") ? (
            <Text size="sm" tone="muted">
              {t("fm")}
            </Text>
          ) : null}
        </div>
      </Card>
      <Card title={t("planTitle")}>
        <div className="flex flex-col gap-4">
          <Text size="sm" tone="muted">
            {t("planLead")}
          </Text>
          <PracticePlanList plan={fit.plan} rows={fit.rows} metas={metas} />
        </div>
      </Card>
    </div>
  );
};
