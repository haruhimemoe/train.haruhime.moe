/**
 * @file src/utils/scout.ts
 * @desc Scout URLs: a typed osu! name cleaned for a path, and the /scout/<a>/vs/<b> link.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** Longest osu! username train accepts (osu! allows 15; ids and old names stay well under). */
export const MAX_NAME = 32;

/**
 * @function readPlayer
 * @param raw {string | undefined} a typed or path-decoded osu! username or id
 * @returns {string | null} the name trimmed, or null when empty or longer than MAX_NAME
 */
export const readPlayer = (raw: string | undefined): string | null => {
  const name = (raw ?? "").trim();
  return name.length > 0 && name.length <= MAX_NAME ? name : null;
};

/**
 * @function scoutHref
 * @param a {string} the first player
 * @param b {string} the second player
 * @returns {string} the scout page comparing them
 */
export const scoutHref = (a: string, b: string): string =>
  `/scout/${encodeURIComponent(a)}/vs/${encodeURIComponent(b)}`;
