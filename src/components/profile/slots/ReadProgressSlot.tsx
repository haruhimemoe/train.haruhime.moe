/**
 * @file src/components/profile/slots/ReadProgressSlot.tsx
 * @desc Background read progress on a profile: while the player's score read runs, a live
 *       card with maps rated of the total, an ETA, and a refresh when it is done.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { useTranslations } from "next-intl";
import type { SlotProps } from "@/components/profile/slots/types";
import { ReadProgress, type ReadProgressCopy } from "@/components/sources/ReadProgress";

const KEYS = [
  "title",
  "label",
  "progress",
  "progressFinding",
  "starting",
  "found",
  "eta",
  "soon",
  "reassure",
  "done",
] as const;

/**
 * @function ReadProgressSlot
 * @param props {SlotProps} the profile result and whether it is the player's own page
 * @returns {JSX.Element | null} the live progress card while a read runs, otherwise nothing
 */
export const ReadProgressSlot = ({ result }: SlotProps) => {
  const t = useTranslations("train.sources");
  if (result.status !== "ok" && result.status !== "no-scores") return null;
  if (result.read.state !== "running") return null;
  const copy = Object.fromEntries(KEYS.map((k) => [k, t.raw(k) as string])) as ReadProgressCopy;
  return <ReadProgress osuId={result.user.osuId} initial={result.read} copy={copy} />;
};
