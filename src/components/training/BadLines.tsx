/**
 * @file src/components/training/BadLines.tsx
 * @desc Lines of an imported pool that couldn't be read, by line number (line 0: a slot from pools.haruhime.moe).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { useTranslations } from "next-intl";
import type { PoolTextError } from "@/utils/pool-text";

/** The bad lines. */
export type BadLinesProps = { errors: readonly PoolTextError[] };

/**
 * @function BadLines
 * @param props {BadLinesProps} the bad lines
 * @returns {JSX.Element | null} a short list, or nothing when every line read
 */
export const BadLines = ({ errors }: BadLinesProps) => {
  const t = useTranslations("train.training");
  if (errors.length === 0) return null;
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="font-bold">{t("badLines")}</p>
      <ul className="list-disc pl-5 text-c2">
        {errors.map((e) => (
          <li key={`${e.line}-${e.reason}`}>
            {e.line > 0 ? t("badLine", { line: e.line, reason: e.reason }) : e.reason}
          </li>
        ))}
      </ul>
    </div>
  );
};
