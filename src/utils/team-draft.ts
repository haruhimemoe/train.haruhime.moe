/**
 * @file src/utils/team-draft.ts
 * @desc Pure helpers for teams and drafting: players per map for a team size, the draft steps
 *       in a URL (?steps=us-ban-NM1,them-pick-DT2) both ways, which slots are reserved (TB), and
 *       a pool's mods as acronyms that change difficulty.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { type DraftStep, DraftStepSchema } from "@haruhimemoe/analysis";

/** At most this many steps are read from a URL. */
export const MAX_STEPS = 40;

/** Slot mods that name a slot, not a mod. */
const NOT_MODS = new Set(["NM", "FM", "TB", "FREEMOD", "FREE"]);

/**
 * @function perMapFor
 * @param size {number} how many players the team has
 * @returns {number} players per map: 2 for a team of 4 or more, else 1
 */
export const perMapFor = (size: number): number => (size >= 4 ? 2 : 1);

/**
 * @function isReserved
 * @param slot {string} a pool slot (NM1, TB)
 * @returns {boolean} true for a tiebreaker slot, which nobody picks or bans
 */
export const isReserved = (slot: string): boolean => /^TB\d*$/i.test(slot.trim());

/**
 * @function parseSteps
 * @param raw {string | undefined} the steps parameter
 * @param slots {readonly string[]} the pool's slots
 * @returns {DraftStep[]} the valid steps in order: known, open (not reserved, not taken before)
 *          slots only; anything else is dropped
 */
export const parseSteps = (raw: string | undefined, slots: readonly string[]): DraftStep[] => {
  if (!raw) return [];
  const known = new Map(slots.map((s) => [s.toUpperCase(), s]));
  const taken = new Set<string>();
  const out: DraftStep[] = [];
  for (const part of raw.split(",").slice(0, MAX_STEPS)) {
    const [side, action, ...rest] = part.trim().split("-");
    const key = known.get(rest.join("-").toUpperCase());
    const parsed = DraftStepSchema.safeParse({ side, action, key });
    if (!parsed.success || !key || taken.has(key) || isReserved(key)) continue;
    taken.add(key);
    out.push(parsed.data);
  }
  return out;
};

/**
 * @function formatSteps
 * @param steps {readonly DraftStep[]} the steps
 * @returns {string} the steps parameter value (empty for none)
 */
export const formatSteps = (steps: readonly DraftStep[]): string =>
  steps.map((s) => `${s.side}-${s.action}-${s.key}`).join(",");

/**
 * @function modAcronyms
 * @param mods {string | readonly string[]} a pool map's mods ("HDHR", ["HD", "HR"], "NM")
 * @returns {string[]} upper-case two-letter acronyms, slot names (NM, FM, TB) left out
 */
export const modAcronyms = (mods: string | readonly string[]): string[] => {
  const joined = (typeof mods === "string" ? [mods] : mods).map((m) => m.toUpperCase().trim());
  const out: string[] = [];
  for (const part of joined) {
    if (NOT_MODS.has(part)) continue;
    for (const pair of part.match(/[A-Z]{2}/g) ?? []) if (!NOT_MODS.has(pair)) out.push(pair);
  }
  return [...new Set(out)];
};
