/**
 * @file src/components/training/SlotFitTable.tsx
 * @desc One slot group's table on a training pool: per map its mods, stars, load, verdict, limiting skill, and (saved pools) the best score since import.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Badge, type BadgeTone, Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { MapCell } from "@/components/training/MapCell";
import { SKILL_COPY } from "@/constants/profile";
import type { PoolMapMeta } from "@/services/training-view";
import { fixed, percent } from "@/utils/format";
import type { Practice } from "@/utils/practice";
import type { SlotFit } from "@/utils/training-fit";

/** The group's rows, the map names, and practice when the pool is saved. */
export type SlotFitTableProps = {
  group: string;
  rows: readonly SlotFit[];
  metas: ReadonlyMap<number, PoolMapMeta>;
  practice?: ReadonlyMap<number, Practice> | undefined;
};

const TONES: Readonly<Record<string, BadgeTone>> = {
  comfortable: "muted",
  playable: "neutral",
  stretch: "accent",
  over: "warning",
  unknown: "muted",
};

/**
 * @function SlotFitTable
 * @param props {SlotFitTableProps} the group's rows
 * @returns {JSX.Element} the table
 */
export const SlotFitTable = ({ group, rows, metas, practice }: SlotFitTableProps) => {
  const t = useTranslations("train.training");
  return (
    <Table caption={group} scrollLabel={group}>
      <THead>
        <tr>
          <Th>{t("slot")}</Th>
          <Th>{t("map")}</Th>
          <Th numeric>{t("stars")}</Th>
          <Th numeric>{t("load")}</Th>
          <Th>{t("verdict")}</Th>
          <Th>{t("limit")}</Th>
          {practice ? <Th>{t("best")}</Th> : null}
        </tr>
      </THead>
      <TBody>
        {rows.map((row) => {
          const best = practice?.get(row.beatmapId)?.best;
          const fit = row.fit;
          return (
            <tr key={row.slot}>
              <Th scope="row">
                {row.slot}
                {row.mods.length > 0 && !row.slot.startsWith(row.mods.join("")) ? (
                  <span className="block font-normal text-c3 text-xs">{row.mods.join("")}</span>
                ) : null}
              </Th>
              <Td>
                <MapCell beatmapId={row.beatmapId} meta={metas.get(row.beatmapId)} />
              </Td>
              <Td numeric>{fixed(row.stars ?? metas.get(row.beatmapId)?.stars ?? 0)}</Td>
              <Td numeric>{fit && Number.isFinite(fit.load) ? fixed(fit.load) : "-"}</Td>
              <Td>
                {fit ? (
                  <Badge tone={TONES[fit.verdict] ?? "muted"}>{t(`verdicts.${fit.verdict}`)}</Badge>
                ) : (
                  t("notRated")
                )}
              </Td>
              <Td>{fit?.bottleneck ? SKILL_COPY[fit.bottleneck].name : "-"}</Td>
              {practice ? (
                <Td>
                  {best
                    ? `${best.score.toLocaleString("en-US")} (${percent(best.accuracy, 2)})`
                    : t("noPractice")}
                </Td>
              ) : null}
            </tr>
          );
        })}
      </TBody>
    </Table>
  );
};
