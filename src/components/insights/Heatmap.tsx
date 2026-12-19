/**
 * @file src/components/insights/Heatmap.tsx
 * @desc Plays by weekday and hour: a 7 by 24 grid with day and hour labels, each cell named
 *       with its count, a 5-step legend and the busiest cell in text.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { useTranslations } from "next-intl";
import { busiest } from "@/utils/chart-bins";
import { level } from "@/utils/play-times";

/** The grid, Monday first, 24 hours each. */
export type HeatmapProps = { grid: readonly (readonly number[])[] };

const SHADES = ["bg-b4", "bg-h2/40", "bg-h2/70", "bg-h1/70", "bg-h1"];
const HOUR_LABELS = [0, 3, 6, 9, 12, 15, 18, 21];

/**
 * @function Heatmap
 * @param props {HeatmapProps} plays per weekday and hour
 * @returns {JSX.Element} the labelled grid, its legend and the busiest time
 */
export const Heatmap = ({ grid }: HeatmapProps) => {
  const t = useTranslations("train.insights");
  const c = useTranslations("train.charts");
  const max = Math.max(0, ...grid.flat());
  const top = busiest(grid);
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <figcaption className="flex flex-col gap-0.5">
        <span className="font-semibold text-c1 text-sm">{t("play.heatmap")}</span>
        {top ? (
          <span className="text-c2 text-sm">
            {c("busiest", {
              day: t(`days.${top.day}` as "days.0"),
              hour: top.hour,
              count: top.count,
            })}
          </span>
        ) : null}
      </figcaption>
      <div className="overflow-x-auto pb-1">
        <ul
          aria-label={c("heatmapLabel")}
          className="grid min-w-[30rem] grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-[3px]"
        >
          {grid.map((row, d) => {
            const day = t(`days.${d}` as "days.0");
            return [
              <li key={`l${day}`} aria-hidden="true" className="pr-1 text-c3 text-xs leading-5">
                {day}
              </li>,
              ...row.map((count, h) => (
                <li
                  // biome-ignore lint/suspicious/noArrayIndexKey: hours are fixed
                  key={`${day}${h}`}
                  aria-label={t("play.cell", { day, hour: h, count })}
                  title={t("play.cell", { day, hour: h, count })}
                  className={`h-5 rounded-[3px] ${SHADES[level(count, max)]}`}
                />
              )),
            ];
          })}
          <li aria-hidden="true" />
          {HOUR_LABELS.map((h) => (
            <li key={h} aria-hidden="true" className="col-span-3 text-c3 text-xs tabular-nums">
              {h}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="flex items-center gap-1.5 text-c3 text-xs">
        <span className="mr-1">{c("legend")}</span>
        <span>{c("fewer")}</span>
        {SHADES.map((s) => (
          <span key={s} className={`size-3.5 rounded-[3px] ${s}`} />
        ))}
        <span>{c("more")}</span>
      </div>
    </figure>
  );
};
