/**
 * @file src/components/insights/Heatmap.tsx
 * @desc Plays by weekday and hour: a 7 by 24 grid of cells, each with an aria-label giving its count.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { useTranslations } from "next-intl";
import { level } from "@/utils/play-times";

/** The grid, Monday first, 24 hours each. */
export type HeatmapProps = { grid: readonly (readonly number[])[] };

const SHADES = ["bg-b3", "bg-h2/40", "bg-h2/70", "bg-h1/80", "bg-h1"];

/**
 * @function Heatmap
 * @param props {HeatmapProps} plays per weekday and hour
 * @returns {JSX.Element} a labelled grid, one row per day
 */
export const Heatmap = ({ grid }: HeatmapProps) => {
  const t = useTranslations("train.insights");
  const max = Math.max(0, ...grid.flat());
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="font-semibold text-c1 text-sm">{t("play.heatmap")}</figcaption>
      <div className="overflow-x-auto">
        <ul className="grid min-w-[32rem] grid-cols-[2.5rem_repeat(24,1fr)] gap-0.5">
          {grid.map((row, d) => {
            const day = t(`days.${d}` as "days.0");
            return [
              <li key={`l${day}`} aria-hidden="true" className="text-c3 text-xs leading-4">
                {day}
              </li>,
              ...row.map((count, h) => (
                <li
                  // biome-ignore lint/suspicious/noArrayIndexKey: hours are fixed
                  key={`${day}${h}`}
                  aria-label={t("play.cell", { day, hour: h, count })}
                  className={`h-4 rounded-sm ${SHADES[level(count, max)]}`}
                />
              )),
            ];
          })}
          <li aria-hidden="true" />
          {[0, 6, 12, 18].map((h) => (
            <li key={h} aria-hidden="true" className="col-span-6 text-c3 text-xs">
              {h}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
};
