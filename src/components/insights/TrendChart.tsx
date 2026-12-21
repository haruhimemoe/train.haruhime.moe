/**
 * @file src/components/insights/TrendChart.tsx
 * @desc One skill by month: an SVG line with a y axis of round ticks, month labels and the
 *       latest value marked (role img, with a title), and a hidden table of the values.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import type { SkillTrendPoint } from "@haruhimemoe/analysis";
import { ChartTable } from "@/components/insights/ChartTable";
import { niceAxis, place } from "@/utils/chart-axes";
import { fixed } from "@/utils/format";

/** The months, and the copy the chart and its table need. */
export type TrendChartProps = {
  points: readonly SkillTrendPoint[];
  label: string;
  monthHeader: string;
  valueHeader: string;
  scoresHeader: string;
};

// Wider than the bar charts, and capped at max-w-xl, so its labels stay about 12px on a
// desktop instead of scaling up three times across the full card.
const W = 480;
const H = 190;
const LEFT = 30;
const RIGHT = 34;
const TOP = 10;
const BOTTOM = 20;

/**
 * @function monthTicks
 * @param count {number} how many months
 * @returns {number[]} the indexes that get a label: first, last and up to two between
 */
const monthTicks = (count: number): number[] =>
  [...new Set([0, Math.round((count - 1) / 3), Math.round(((count - 1) * 2) / 3), count - 1])]
    .filter((i) => i >= 0)
    .sort((a, b) => a - b);

/**
 * @function TrendChart
 * @param props {TrendChartProps} the monthly values, oldest first
 * @returns {JSX.Element} the chart and its table
 */
export const TrendChart = ({
  points,
  label,
  monthHeader,
  valueHeader,
  scoresHeader,
}: TrendChartProps) => {
  const values = points.map((p) => p.value);
  const axis = niceAxis(Math.min(...values), Math.max(...values), 4);
  const x = (i: number) =>
    points.length > 1
      ? LEFT + (i / (points.length - 1)) * (W - LEFT - RIGHT)
      : (W - RIGHT + LEFT) / 2;
  const y = (v: number) => place(v, axis, H - BOTTOM, TOP);
  const last = points.at(-1);
  return (
    <figure className="flex w-full max-w-xl flex-col gap-1">
      <svg role="img" viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
        <title>{label}</title>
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
        {monthTicks(points.length).map((i) => (
          <text
            key={i}
            x={x(i)}
            y={H - 6}
            textAnchor="middle"
            className="fill-c3 text-[9px] tabular-nums"
          >
            {points[i]?.month}
          </text>
        ))}
        <polyline
          points={points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ")}
          fill="none"
          className="stroke-h1"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <circle
            key={p.month}
            cx={x(i)}
            cy={y(p.value)}
            r={points.length > 60 ? 1.25 : 2}
            className="fill-h1"
          />
        ))}
        {last ? (
          <text
            x={x(points.length - 1) + 5}
            y={y(last.value)}
            dominantBaseline="middle"
            className="fill-c1 font-semibold text-[10px] tabular-nums"
          >
            {fixed(last.value)}
          </text>
        ) : null}
      </svg>
      <ChartTable
        caption={label}
        headers={[monthHeader, valueHeader, scoresHeader]}
        rows={points.map((p) => [p.month, fixed(p.value), p.samples])}
      />
    </figure>
  );
};
