/**
 * @file src/utils/radar.ts
 * @desc Radar chart geometry: where an axis value sits, the rings, and the outline of a series,
 *       split into open runs where an axis has no value.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

/** The chart's top value; values are clamped to 0 through this. */
export const RADAR_MAX = 100;

/** The rings drawn behind the series. */
export const RADAR_RINGS = [25, 50, 75, 100] as const;

/** A point in SVG units. */
export type Point = { x: number; y: number };

/** The chart frame: centre and outer radius. */
export type RadarFrame = { cx: number; cy: number; radius: number };

const round = (n: number): number => Math.round(n * 100) / 100;

/**
 * @function radarPoint
 * @param i {number} the axis, 0 at the top, going clockwise
 * @param n {number} how many axes
 * @param value {number} 0 to RADAR_MAX (clamped)
 * @param frame {RadarFrame} the chart frame
 * @returns {Point} the point, rounded to 0.01
 */
export const radarPoint = (i: number, n: number, value: number, frame: RadarFrame): Point => {
  const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
  const v = Number.isFinite(value) ? Math.min(RADAR_MAX, Math.max(0, value)) : 0;
  const r = (frame.radius * v) / RADAR_MAX;
  return { x: round(frame.cx + r * Math.cos(angle)), y: round(frame.cy + r * Math.sin(angle)) };
};

const toPoints = (points: readonly Point[]): string => points.map((p) => `${p.x},${p.y}`).join(" ");

/**
 * @function ringPoints
 * @param n {number} how many axes
 * @param value {number} the ring's value
 * @param frame {RadarFrame} the chart frame
 * @returns {string} an SVG points list for the ring polygon
 */
export const ringPoints = (n: number, value: number, frame: RadarFrame): string =>
  toPoints(Array.from({ length: n }, (_, i) => radarPoint(i, n, value, frame)));

/** One piece of a series outline: closed when every axis has a value. */
export type RadarSegment = { closed: boolean; points: string };

/**
 * @function radarSegments
 * @param values {readonly (number | null)[]} one value per axis; null is a gap
 * @param frame {RadarFrame} the chart frame
 * @returns {RadarSegment[]} one closed polygon without gaps; otherwise each run of two or more
 *          neighbouring values (wrapping past the last axis) as an open line; none when no run
 */
export const radarSegments = (
  values: readonly (number | null)[],
  frame: RadarFrame,
): RadarSegment[] => {
  const n = values.length;
  const at = (i: number) => radarPoint(i, n, values[i] ?? 0, frame);
  if (n === 0) return [];
  if (values.every((v) => v !== null)) {
    return [{ closed: true, points: toPoints(values.map((_, i) => at(i))) }];
  }
  const start = values.indexOf(null);
  const runs: number[][] = [];
  let run: number[] = [];
  for (let k = 1; k <= n; k += 1) {
    const i = (start + k) % n;
    if (values[i] === null) {
      if (run.length > 0) runs.push(run);
      run = [];
    } else run.push(i);
  }
  if (run.length > 0) runs.push(run);
  return runs
    .filter((r) => r.length >= 2)
    .map((r) => ({ closed: false, points: toPoints(r.map(at)) }));
};

/**
 * @function labelAnchor
 * @param point {Point} where the label sits
 * @param cx {number} the chart's centre x
 * @returns {"start" | "middle" | "end"} the text anchor that keeps the label outside the chart
 */
export const labelAnchor = (point: Point, cx: number): "start" | "middle" | "end" => {
  if (Math.abs(point.x - cx) < 1) return "middle";
  return point.x > cx ? "start" : "end";
};

/** The ring marked as the player's star level (an index of 50). */
export const INDEX_MID_RING = 50;

/** One player's values, one per axis (null is a gap), and each point's title. */
export type RadarSeries = { name: string; values: (number | null)[]; titles: string[] };
