/**
 * @file src/utils/period-maps.ts
 * @desc Beatmap ids out of what a player pastes into a session: plain ids or osu! links
 *       (/b/<id>, /beatmaps/<id>, /beatmapsets/<set>#osu/<id>), split by lines, commas or spaces.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { MAX_SESSION_MAPS } from "@/constants/periods";

const LINK = /(?:#(?:osu|taiko|fruits|mania)\/|\/b\/|\/beatmaps\/)(\d{1,10})/;

/**
 * @function parseMapIds
 * @param text {string} what the player typed
 * @returns {number[] | null} the distinct beatmap ids in order, or null when a piece is neither
 *          an id nor a beatmap link, or there are more than MAX_SESSION_MAPS
 */
export const parseMapIds = (text: string): number[] | null => {
  const ids: number[] = [];
  for (const piece of text.split(/[\s,]+/).filter(Boolean)) {
    const id = /^\d{1,10}$/.test(piece) ? piece : LINK.exec(piece)?.[1];
    if (!id || Number(id) <= 0) return null;
    if (!ids.includes(Number(id))) ids.push(Number(id));
  }
  return ids.length > MAX_SESSION_MAPS ? null : ids;
};
