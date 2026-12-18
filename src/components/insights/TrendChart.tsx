/**
 * @file src/components/insights/TrendChart.tsx
 * @desc One skill by month: an SVG line (role img, with a title) and a hidden table of the values.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { SkillTrendPoint } from "@haruhimemoe/analysis";
import { ChartTable } from "@/components/insights/ChartTable";
import { fixed } from "@/utils/format";
import { linePoints } from "@/utils/play-times";

/** The months, and the copy the chart and its table need. */
export type TrendChartProps = {
  points: readonly SkillTrendPoint[];
  label: string;
  monthHeader: string;
  valueHeader: string;
  scoresHeader: string;
};

const W = 320;
const H = 96;

/**
 * @function TrendChart
 * @param props {TrendChartProps} the monthly values, oldest first
 * @returns {JSX.Element} the line with first and last month under it, and its table
 */
export const TrendChart = ({
  points,
  label,
  monthHeader,
  valueHeader,
  scoresHeader,
}: TrendChartProps) => (
  <figure className="flex flex-col gap-1">
    <svg
      role="img"
      viewBox={`0 0 ${W} ${H}`}
      className="h-24 w-full rounded-md bg-b3"
      preserveAspectRatio="none"
    >
      <title>{label}</title>
      <polyline
        points={linePoints(
          points.map((p) => p.value),
          W,
          H,
          8,
        )}
        fill="none"
        className="stroke-h1"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <div aria-hidden="true" className="flex justify-between text-c3 text-xs">
      <span>{points[0]?.month}</span>
      <span>{points.at(-1)?.month}</span>
    </div>
    <ChartTable
      caption={label}
      headers={[monthHeader, valueHeader, scoresHeader]}
      rows={points.map((p) => [p.month, fixed(p.value), p.samples])}
    />
  </figure>
);
