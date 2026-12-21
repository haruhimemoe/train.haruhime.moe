/**
 * @file src/components/insights/BarChart.tsx
 * @desc Plain SVG bars (plays per week or month, star and length histograms) with a y axis of
 *       round ticks, spaced x labels, a one-line summary as the image name and a hidden table
 *       of the same values.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Mon Dec 21, 2026
 */

import { useTranslations } from "next-intl";
import { ChartTable } from "@/components/insights/ChartTable";
import { niceAxis, place } from "@/utils/chart-axes";

/** One bar: its label, an optional shorter axis label, and its count. */
export type Bar = { label: string; short?: string; count: number };

/** A titled bar chart. */
export type BarChartProps = {
  title: string;
  caption: string;
  labelHeader: string;
  countHeader: string;
  bars: readonly Bar[];
};

const W = 320;
const H = 150;
const LEFT = 26;
const RIGHT = 4;
const TOP = 8;
const BOTTOM = 20;
const MAX_LABELS = 6;
// A centred label this close to the right edge would be cut off: end-anchor it there instead.
const EDGE = 18;

/**
 * @function BarChart
 * @param props {BarChartProps} the bars and their copy
 * @returns {JSX.Element} the chart as a named image, and a table that reads the same
 */
export const BarChart = ({ title, caption, labelHeader, countHeader, bars }: BarChartProps) => {
  const t = useTranslations("train.charts");
  const peak = bars.reduce<Bar | null>((a, b) => (b.count > (a?.count ?? 0) ? b : a), null);
  const summary = peak
    ? t("summary", { title: caption, label: peak.label, count: peak.count })
    : t("summaryEmpty", { title: caption });
  const axis = niceAxis(0, Math.max(4, peak?.count ?? 0), 4);
  const slot = (W - LEFT - RIGHT) / Math.max(1, bars.length);
  const every = Math.ceil(bars.length / MAX_LABELS);
  const y = (v: number) => place(v, axis, H - BOTTOM, TOP);
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="font-semibold text-c1 text-sm">{title}</figcaption>
      <svg role="img" aria-label={summary} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
        {axis.ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-b3" />
            <text
              x={LEFT - 4}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-c3 text-[9px] tabular-nums"
            >
              {tick}
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const x = LEFT + i * slot;
          const top = y(b.count);
          return (
            <g key={b.label}>
              {b.count > 0 ? (
                <rect
                  x={x + slot * 0.12}
                  y={Math.min(top, H - BOTTOM - 1.5)}
                  width={Math.max(1, slot * 0.76)}
                  height={Math.max(1.5, H - BOTTOM - top)}
                  rx={1.5}
                  className="fill-h1"
                >
                  <title>{`${b.label}: ${b.count}`}</title>
                </rect>
              ) : null}
              {i % every === 0 ? (
                <text
                  x={x + slot / 2 > W - EDGE ? W - RIGHT : x + slot / 2}
                  y={H - 6}
                  textAnchor={x + slot / 2 > W - EDGE ? "end" : "middle"}
                  className="fill-c3 text-[9px] tabular-nums"
                >
                  {b.short ?? b.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <ChartTable
        caption={caption}
        headers={[labelHeader, countHeader]}
        rows={bars.map((b) => [b.label, b.count])}
      />
    </figure>
  );
};
