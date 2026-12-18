/**
 * @file src/components/insights/BarChart.tsx
 * @desc Plain CSS bars (plays per week, star and length histograms) with a hidden table of the same values.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { ChartTable } from "@/components/insights/ChartTable";

/** One bar: its label and count. */
export type Bar = { label: string; count: number };

/** A titled bar chart. */
export type BarChartProps = {
  title: string;
  caption: string;
  labelHeader: string;
  countHeader: string;
  bars: readonly Bar[];
};

/**
 * @function BarChart
 * @param props {BarChartProps} the bars and their copy
 * @returns {JSX.Element} the bars (hidden from screen readers) and a table that reads the same
 */
export const BarChart = ({ title, caption, labelHeader, countHeader, bars }: BarChartProps) => {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="font-semibold text-c1 text-sm">{title}</figcaption>
      <div aria-hidden="true" className="flex h-28 items-end gap-px">
        {bars.map((b) => (
          <div
            key={b.label}
            className="min-w-0 flex-1 rounded-t-sm bg-h1"
            style={{ height: `${Math.max(b.count > 0 ? 3 : 0, (b.count / max) * 100)}%` }}
            title={`${b.label}: ${b.count}`}
          />
        ))}
      </div>
      <div aria-hidden="true" className="flex justify-between text-c3 text-xs">
        <span>{bars[0]?.label}</span>
        <span>{bars.at(-1)?.label}</span>
      </div>
      <ChartTable
        caption={caption}
        headers={[labelHeader, countHeader]}
        rows={bars.map((b) => [b.label, b.count])}
      />
    </figure>
  );
};
