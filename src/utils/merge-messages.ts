/**
 * @file src/utils/merge-messages.ts
 * @desc Merges train's message overlay (src/messages/overlay.json) over the @haruhimemoe/messages
 *       catalogs: nested objects merge, any other value from the overlay wins.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** A message catalog: strings nested in objects. */
export type MessageTree = { [key: string]: unknown };

const isTree = (value: unknown): value is MessageTree =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * @function deepMerge
 * @param base {MessageTree} the catalog
 * @param overlay {MessageTree} keys to add or replace
 * @returns {MessageTree} a new tree; neither input is changed
 */
export const deepMerge = (base: MessageTree, overlay: MessageTree): MessageTree => {
  const out: MessageTree = { ...base };
  for (const [key, value] of Object.entries(overlay)) {
    const current = out[key];
    out[key] = isTree(current) && isTree(value) ? deepMerge(current, value) : value;
  }
  return out;
};
