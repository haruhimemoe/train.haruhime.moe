/**
 * @file src/components/matches/MatchOptions.tsx
 * @desc The match page's options: which match cost formula, and how many warmups to skip. A GET form back to the same page.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { MATCH_COST_FORMULAS } from "@haruhimemoe/osu/match";
import { Button, Select, TextInput } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { MAX_WARMUPS, type ReportOptions } from "@/utils/match-report";

/** The match id and the options in use. */
export type MatchOptionsProps = { matchId: number; options: ReportOptions };

const FORMULA_NAMES = {
  bathbot: "Bathbot",
  osuplus: "osu!plus",
  flashlight: "Flashlight",
  elitebotix: "Elitebotix",
} as const;

/**
 * @function MatchOptions
 * @param props {MatchOptionsProps} the match and its options
 * @returns {Promise<JSX.Element>} the formula select and warmups field
 */
export const MatchOptions = async ({ matchId, options }: MatchOptionsProps) => {
  const t = await getTranslations("train.scout.matches");
  return (
    <form action={`/matches/${matchId}`} method="get" className="flex flex-wrap items-end gap-3">
      <Select id="formula" name="formula" label={t("formula")} defaultValue={options.formula}>
        {MATCH_COST_FORMULAS.map((formula) => (
          <option key={formula} value={formula}>
            {FORMULA_NAMES[formula]}
          </option>
        ))}
      </Select>
      <TextInput
        id="warmups"
        name="warmups"
        type="number"
        min={0}
        max={MAX_WARMUPS}
        label={t("warmups")}
        defaultValue={options.warmups}
      />
      <Button type="submit" variant="secondary">
        {t("apply")}
      </Button>
    </form>
  );
};
