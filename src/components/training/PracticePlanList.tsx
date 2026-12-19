/**
 * @file src/components/training/PracticePlanList.tsx
 * @desc The practice plan on a training pool: per limiting skill the playable and stretch slots, easiest first.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import type { PracticePlan } from "@haruhimemoe/analysis";
import { SectionHeading, Surface, Text } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { MapCell } from "@/components/training/MapCell";
import { SKILL_COPY } from "@/constants/profile";
import type { PoolMapMeta } from "@/services/training-view";
import { fixed } from "@/utils/format";
import type { SlotFit } from "@/utils/training-fit";

/** The plan (keyed by slot), the rows for beatmap ids, and the names. */
export type PracticePlanListProps = {
  plan: PracticePlan;
  rows: readonly SlotFit[];
  metas: ReadonlyMap<number, PoolMapMeta>;
};

/**
 * @function PracticePlanList
 * @param props {PracticePlanListProps} the plan
 * @returns {JSX.Element} one ordered list per skill, or a plain line when there's nothing to practise
 */
export const PracticePlanList = ({ plan, rows, metas }: PracticePlanListProps) => {
  const t = useTranslations("train.training");
  const skills = Object.entries(plan).filter(([, fits]) => (fits?.length ?? 0) > 0);
  if (skills.length === 0) return <Text tone="muted">{t("planEmpty")}</Text>;
  const bySlot = new Map(rows.map((r) => [r.slot, r]));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {skills.map(([skill, fits]) => (
        <Surface as="section" padding="md" key={skill} className="flex flex-col gap-3">
          <SectionHeading level={3}>
            {(SKILL_COPY as Readonly<Record<string, { name: string }>>)[skill]?.name ?? skill}
          </SectionHeading>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            {(fits ?? []).map((fit) => {
              const row = bySlot.get(fit.key);
              return row ? (
                <li key={fit.key}>
                  <span className="font-bold">{fit.key}</span>{" "}
                  <span className="text-c3 text-sm">
                    {`${t("load")} ${fixed(fit.load)}, ${t(`verdicts.${fit.verdict}`)}`}
                  </span>
                  <MapCell beatmapId={row.beatmapId} meta={metas.get(row.beatmapId)} />
                </li>
              ) : null;
            })}
          </ol>
        </Surface>
      ))}
    </div>
  );
};
