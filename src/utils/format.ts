/**
 * @file src/utils/format.ts
 * @desc Number formatting for the profile tables. Pure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

/**
 * @function fixed
 * @param value {number} a number
 * @param digits {number} decimals (default 2)
 * @returns {string} the number at that many decimals; "-" for 0 or a non-finite number
 */
export const fixed = (value: number, digits = 2): string =>
  Number.isFinite(value) && value !== 0 ? value.toFixed(digits) : "-";

/**
 * @function percent
 * @param value {number} 0 to 1
 * @param digits {number} decimals (default 0)
 * @returns {string} like "98.40%"; "-" for a non-finite number
 */
export const percent = (value: number, digits = 0): string =>
  Number.isFinite(value) ? `${(value * 100).toFixed(digits)}%` : "-";

/**
 * @function confidenceLabel
 * @param confidence {number} 0 to 1
 * @returns {string} "low" under 0.34, "medium" under 0.67, otherwise "high"
 */
export const confidenceLabel = (confidence: number): string => {
  if (!(confidence >= 0.34)) return "low";
  return confidence < 0.67 ? "medium" : "high";
};

/**
 * @function dateOnly
 * @param iso {string} an ISO 8601 time
 * @returns {string} its UTC date, YYYY-MM-DD; "" when it doesn't parse
 */
export const dateOnly = (iso: string): string => {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : "";
};
