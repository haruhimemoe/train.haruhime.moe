/**
 * @file src/components/training/SavedPoolList.tsx
 * @desc The signed-in player's saved training pools, newest first, each linking to its fit.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Text, TextLink } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { dateOnly } from "@/utils/format";

/** A saved pool as the list shows it. */
export type SavedPoolItem = { id: string; name: string; maps: number; importedAt: string };

/** The pools. */
export type SavedPoolListProps = { pools: readonly SavedPoolItem[] };

/**
 * @function SavedPoolList
 * @param props {SavedPoolListProps} the pools
 * @returns {JSX.Element} the list, or a plain line when there are none
 */
export const SavedPoolList = ({ pools }: SavedPoolListProps) => {
  const t = useTranslations("train.training");
  if (pools.length === 0) return <Text tone="muted">{t("noSaved")}</Text>;
  return (
    <ul className="flex flex-col gap-2">
      {pools.map((p) => (
        <li key={p.id} className="flex flex-wrap items-baseline gap-x-3">
          <TextLink href={`/training/${p.id}`}>{p.name}</TextLink>
          <span className="text-c3 text-sm">
            {`${t("mapsCount", { count: p.maps })}, ${t("importedOn", { date: dateOnly(p.importedAt) })}`}
          </span>
        </li>
      ))}
    </ul>
  );
};
