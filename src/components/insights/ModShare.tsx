/**
 * @file src/components/insights/ModShare.tsx
 * @desc Mod use as one stacked horizontal bar (a named image, wide segments labelled) and a
 *       list that gives each mod group's share in text, largest first.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { BUCKETS, type Bucket } from "@haruhimemoe/analysis";
import { useTranslations } from "next-intl";
import { BUCKET_COPY } from "@/constants/profile";
import { percent } from "@/utils/format";

/** Each mod group's share of plays (0 to 1). */
export type ModShareProps = { shares: Partial<Record<Bucket, number>> };

/** Each group's fill and the ink that reads on it. */
const SWATCH: Record<Bucket, { fill: string; ink: string }> = {
  NM: { fill: "bg-c2", ink: "text-b6" },
  HD: { fill: "bg-h1", ink: "text-b6" },
  HR: { fill: "bg-h2", ink: "text-c1" },
  HDHR: { fill: "bg-h1/50", ink: "text-c1" },
  DT: { fill: "bg-c4", ink: "text-b6" },
  HT: { fill: "bg-b1", ink: "text-c1" },
  EZ: { fill: "bg-c3", ink: "text-b6" },
  FL: { fill: "bg-h2/50", ink: "text-c1" },
};

/** Segments narrower than this share carry no label inside. */
const LABEL_MIN = 0.1;

/**
 * @function ModShare
 * @param props {ModShareProps} the shares
 * @returns {JSX.Element} the bar and its list
 */
export const ModShare = ({ shares }: ModShareProps) => {
  const t = useTranslations("train.insights.play");
  const c = useTranslations("train.charts");
  const used = BUCKETS.filter((b) => (shares[b] ?? 0) > 0).sort(
    (a, b) => (shares[b] ?? 0) - (shares[a] ?? 0),
  );
  const list = used.map((b) => `${BUCKET_COPY[b]} ${percent(shares[b] ?? 0)}`);
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <figcaption className="font-semibold text-c1 text-sm">{t("mods")}</figcaption>
      <div
        role="img"
        aria-label={c("modsLabel", { list: list.join(", ") })}
        className="flex h-7 overflow-hidden rounded-md bg-b4"
      >
        {used.map((b) => {
          const share = shares[b] ?? 0;
          return (
            <div
              key={b}
              className={`flex min-w-0 items-center justify-center font-semibold text-xs ${SWATCH[b].fill} ${SWATCH[b].ink}`}
              style={{ width: `${share * 100}%` }}
            >
              {share >= LABEL_MIN ? b : null}
            </div>
          );
        })}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-c2 text-sm">
        {used.map((b) => (
          <li key={b} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-3 shrink-0 rounded-sm ${SWATCH[b].fill}`} />
            <span className="truncate">{BUCKET_COPY[b]}</span>
            <span className="ml-auto text-c3 tabular-nums">{percent(shares[b] ?? 0)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
};
