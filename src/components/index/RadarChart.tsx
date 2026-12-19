/**
 * @file src/components/index/RadarChart.tsx
 * @desc A plain SVG radar of skill indexes on 0 to 100: rings at 25, 50, 75 and 100 (50 marked as
 *       the player's star level), one outline per player (first filled with round points,
 *       second dashed with square points), gaps for axes without an index. Every point
 *       carries its value in a <title> on hover. Points are not focusable: inside role img they
 *       would take focus with no name, so keyboard and screen reader users get the table view.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import {
  INDEX_MID_RING,
  labelAnchor,
  RADAR_RINGS,
  type RadarFrame,
  type RadarSeries,
  radarPoint,
  radarSegments,
  ringPoints,
} from "@/utils/radar";

/** Axis labels, series, the chart's accessible name and the ring and gap words. */
export type RadarChartProps = {
  labels: string[];
  gaps: boolean[];
  series: RadarSeries[];
  title: string;
  starLevel: string;
  gap: string;
};

const W = 420;
const H = 340;
const frame: RadarFrame = { cx: W / 2, cy: H / 2, radius: 118 };
const POINT = "cursor-default";

/**
 * @function RadarChart
 * @param props {RadarChartProps} the axes and players
 * @returns {JSX.Element} the SVG, role img, named by title
 */
export const RadarChart = ({ labels, gaps, series, title, starLevel, gap }: RadarChartProps) => {
  const n = labels.length;
  const small = n > 8;
  const mid = radarPoint(0, n, INDEX_MID_RING, frame);
  return (
    <svg
      role="img"
      aria-label={title}
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto h-auto w-full max-w-md"
    >
      <title>{title}</title>
      {RADAR_RINGS.map((ring) => (
        <polygon
          key={ring}
          points={ringPoints(n, ring, frame)}
          fill="none"
          className={ring === INDEX_MID_RING ? "stroke-c2" : "stroke-b5"}
          strokeWidth={ring === INDEX_MID_RING ? 1.5 : 1}
          strokeDasharray={ring === INDEX_MID_RING ? "4 3" : undefined}
        />
      ))}
      {labels.map((label, i) => {
        const end = radarPoint(i, n, 100, frame);
        const at = radarPoint(i, n, small ? 112 : 116, frame);
        return (
          <g key={label}>
            <line
              x1={frame.cx}
              y1={frame.cy}
              x2={end.x}
              y2={end.y}
              className="stroke-b5"
              strokeWidth={1}
            />
            <text
              x={at.x}
              y={at.y}
              textAnchor={labelAnchor(at, frame.cx)}
              dominantBaseline="middle"
              className={`${gaps[i] ? "fill-c3" : "fill-c1"} ${small ? "text-[10px]" : "text-xs"}`}
            >
              {label}
              {gaps[i] ? (
                <tspan x={at.x} dy="1.2em" className="fill-c3 text-[10px]">
                  {gap}
                </tspan>
              ) : null}
            </text>
          </g>
        );
      })}
      <text x={mid.x + 4} y={mid.y - 4} className="fill-c2 text-[10px]">
        {starLevel}
      </text>
      {series.map((s, k) =>
        radarSegments(s.values, frame).map((seg) => {
          const Shape = seg.closed ? "polygon" : "polyline";
          return (
            <Shape
              key={`${s.name}-${seg.points}`}
              points={seg.points}
              className={
                k > 0
                  ? "fill-none stroke-c1"
                  : seg.closed
                    ? "fill-h1/25 stroke-h1"
                    : "fill-none stroke-h1"
              }
              strokeWidth={2}
              strokeDasharray={k === 0 ? undefined : "6 4"}
            />
          );
        }),
      )}
      {series.map((s, k) =>
        s.values.map((v, i) => {
          if (v === null) return null;
          const p = radarPoint(i, n, v, frame);
          const key = `${s.name}-${labels[i]}`;
          return k === 0 ? (
            <circle key={key} cx={p.x} cy={p.y} r={4} className={`fill-h1 ${POINT}`}>
              <title>{s.titles[i]}</title>
            </circle>
          ) : (
            <rect
              key={key}
              x={p.x - 3.5}
              y={p.y - 3.5}
              width={7}
              height={7}
              className={`fill-b1 stroke-c1 ${POINT}`}
              strokeWidth={1.5}
            >
              <title>{s.titles[i]}</title>
            </rect>
          );
        }),
      )}
    </svg>
  );
};
