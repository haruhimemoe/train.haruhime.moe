/**
 * @file src/utils/chart-axes.ts
 * @desc Axis helpers for the plain SVG charts: round tick steps over a value range and the
 *       spot a value sits at between two pixel edges. Pure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

/** An axis: its lowest and highest values and the ticks between them, lowest first. */
export type Axis = { lo: number; hi: number; ticks: number[] };

const STEPS = [1, 2, 2.5, 5, 10];

/**
 * @function niceStep
 * @param raw {number} the step a range would need for its tick count
 * @returns {number} the next round step (1, 2, 2.5 or 5 times a power of ten) at or above raw
 */
const niceStep = (raw: number): number => {
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (STEPS.find((s) => norm <= s + 1e-9) ?? 10) * mag;
};

/**
 * @function niceAxis
 * @param min {number} the smallest value drawn
 * @param max {number} the largest value drawn
 * @param count {number} about how many steps to show (default 4)
 * @returns {Axis} round lo and hi around the values and every tick between; one value gets a
 *          one-step range around it, and an empty range starts at 0
 */
export const niceAxis = (min: number, max: number, count = 4): Axis => {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { lo: 0, hi: 1, ticks: [0, 1] };
  const span = max - min;
  const step = niceStep(span > 0 ? span / count : Math.max(Math.abs(max), 1) / count);
  let lo = Math.floor(min / step) * step;
  let hi = Math.ceil(max / step) * step;
  if (hi === lo) {
    lo -= lo === 0 ? 0 : step;
    hi += step;
  }
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(6)));
  return { lo: Number(lo.toFixed(6)), hi: Number(hi.toFixed(6)), ticks };
};

/**
 * @function place
 * @param value {number} a value on the axis
 * @param axis {Axis} the axis
 * @param from {number} the pixel lo sits at
 * @param to {number} the pixel hi sits at
 * @returns {number} the pixel value sits at
 */
export const place = (value: number, axis: Axis, from: number, to: number): number =>
  from + ((value - axis.lo) / (axis.hi - axis.lo || 1)) * (to - from);
