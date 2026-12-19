/**
 * @file src/components/periods/FocusOptions.tsx
 * @desc The options of a session's focus select: the period's goals first, then every skill
 *       and sub-skill, then "Other".
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { SKILLS, SUB_SKILL_IDS } from "@haruhimemoe/analysis";
import { useTranslations } from "next-intl";
import { goalMessageKey } from "@/utils/period-goals";

/** The period's goals. */
export type FocusOptionsProps = { goals: readonly string[] };

/**
 * @function FocusOptions
 * @param props {FocusOptionsProps} the goals to list first
 * @returns {JSX.Element} option groups for a select
 */
export const FocusOptions = ({ goals }: FocusOptionsProps) => {
  const t = useTranslations("train.periods");
  const label = (id: string) => t(goalMessageKey(id) as "other");
  const rest = [...SKILLS, ...SUB_SKILL_IDS].filter((id) => !goals.includes(id));
  return (
    <>
      <optgroup label={t("goals.title")}>
        {goals.map((id) => (
          <option key={id} value={id}>
            {label(id)}
          </option>
        ))}
      </optgroup>
      <optgroup label={t("session.rest")}>
        {rest.map((id) => (
          <option key={id} value={id}>
            {label(id)}
          </option>
        ))}
        <option value="other">{label("other")}</option>
      </optgroup>
    </>
  );
};
