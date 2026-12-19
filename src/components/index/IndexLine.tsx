/**
 * @file src/components/index/IndexLine.tsx
 * @desc The lines under the radar: what the index means, the star level it is measured at, the
 *       lowest skill, and the stamina note when short maps were left out.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Text } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { fixed } from "@/utils/format";
import type { StaminaNote } from "@/utils/skill-index";

/** The stars, the lowest skill (name and index) if any, and the stamina note. */
export type IndexLineProps = {
  stars: number;
  weakest: { name: string; index: number } | null;
  stamina: StaminaNote;
};

/**
 * @function IndexLine
 * @param props {IndexLineProps} what to say
 * @returns {Promise<JSX.Element>} the lines
 */
export const IndexLine = async ({ stars, weakest, stamina }: IndexLineProps) => {
  const t = await getTranslations("train.index");
  return (
    <div className="flex flex-col gap-1">
      <Text>
        {weakest
          ? t("weakest", { skill: weakest.name.toLowerCase(), index: weakest.index })
          : t("noWeakest")}
      </Text>
      <Text size="sm" tone="muted">
        {`${t("explain")} ${t("at", { stars: fixed(stars) })}`}
      </Text>
      {stamina ? (
        <Text size="sm" tone="muted">
          {stamina === "all" ? t("staminaAll") : t("stamina")}
        </Text>
      ) : null}
    </div>
  );
};
