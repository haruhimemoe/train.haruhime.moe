/**
 * @file src/utils/catalog-default.ts
 * @desc The star range /maps opens on when the URL names none: the player's usual stars (plus
 *       or minus USUAL_STARS_WINDOW, on 0.5 steps) when known, else DEFAULT_CATALOG_STARS.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Dec 21, 2026
 * @modified Mon Dec 21, 2026
 */

import { DEFAULT_CATALOG_STARS, MAX_FILTER_STARS, USUAL_STARS_WINDOW } from "@/constants/catalog";

/**
 * @function defaultStars
 * @param usual {number | null} the player's usual NM stars, when known
 * @returns {readonly [number, number]} the range to open on
 */
export const defaultStars = (usual: number | null): readonly [number, number] => {
  if (usual === null || !Number.isFinite(usual) || usual <= 0) return DEFAULT_CATALOG_STARS;
  const min = Math.max(0, Math.floor((usual - USUAL_STARS_WINDOW) * 2) / 2);
  const max = Math.min(MAX_FILTER_STARS, Math.ceil((usual + USUAL_STARS_WINDOW) * 2) / 2);
  return [min, max];
};
