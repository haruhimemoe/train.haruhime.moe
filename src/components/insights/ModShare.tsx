/**
 * @file src/components/insights/ModShare.tsx
 * @desc Mod use as one stacked bar with a legend that gives each mod group's share in text.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { BUCKETS, type Bucket } from "@haruhimemoe/analysis";
import { useTranslations } from "next-intl";
import { BUCKET_COPY } from "@/constants/profile";
import { percent } from "@/utils/format";

/** Each mod group's share of plays (0 to 1). */
export type ModShareProps = { shares: Partial<Record<Bucket, number>> };

const SWATCH: Record<Bucket, string> = {
  NM: "bg-c2",
  HD: "bg-h1",
  HR: "bg-h2",
  HDHR: "bg-h1/50",
  DT: "bg-c3",
  HT: "bg-b6",
  EZ: "bg-c4",
  FL: "bg-h2/50",
};

/**
 * @function ModShare
 * @param props {ModShareProps} the shares
 * @returns {JSX.Element} the bar (hidden from screen readers) and its legend list
 */
export const ModShare = ({ shares }: ModShareProps) => {
  const t = useTranslations("train.insights.play");
  const used = BUCKETS.filter((b) => (shares[b] ?? 0) > 0);
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="font-semibold text-c1 text-sm">{t("mods")}</figcaption>
      <div aria-hidden="true" className="flex h-4 overflow-hidden rounded-sm">
        {used.map((b) => (
          <div key={b} className={SWATCH[b]} style={{ width: `${(shares[b] ?? 0) * 100}%` }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-c2 text-sm">
        {used.map((b) => (
          <li key={b} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-3 rounded-sm ${SWATCH[b]}`} />
            {`${BUCKET_COPY[b]} ${percent(shares[b] ?? 0)}`}
          </li>
        ))}
      </ul>
    </figure>
  );
};
