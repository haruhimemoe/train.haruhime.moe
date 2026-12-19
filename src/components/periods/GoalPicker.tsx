/**
 * @file src/components/periods/GoalPicker.tsx
 * @desc Goal checkboxes for a period: each skill and, under it, its sub-skills. At most six;
 *       once six are picked the rest are disabled.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { SKILLS, SUB_SKILLS } from "@haruhimemoe/analysis";
import { Checkbox } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { MAX_GOALS } from "@/constants/periods";

/** The picked goals and the change handler. */
export type GoalPickerProps = {
  idPrefix: string;
  value: readonly string[];
  onChange: (next: string[]) => void;
};

/**
 * @function GoalPicker
 * @param props {GoalPickerProps} the picked goals
 * @returns {JSX.Element} a fieldset of checkboxes, one group per skill
 */
export const GoalPicker = ({ idPrefix, value, onChange }: GoalPickerProps) => {
  const t = useTranslations("train.periods");
  const full = value.length >= MAX_GOALS;
  const box = (id: string, label: string) => (
    <Checkbox
      key={id}
      id={`${idPrefix}-goal-${id.replace(".", "-")}`}
      label={label}
      checked={value.includes(id)}
      disabled={full && !value.includes(id)}
      onChange={(e) =>
        onChange(e.target.checked ? [...value, id] : value.filter((goal) => goal !== id))
      }
    />
  );
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="font-semibold text-c1 text-sm">{t("form.goals")}</legend>
      <p className="text-c3 text-xs">{t("form.goalsHint")}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((skill) => (
          <div key={skill} className="flex flex-col gap-1 rounded-md bg-b3 p-3">
            {box(skill, t(`skill.${skill}`))}
            <div className="flex flex-col gap-1 pl-4">
              {SUB_SKILLS[skill].map((sub) =>
                box(`${skill}.${sub}`, t(`sub.${skill}.${sub}` as "sub.aim.jumps")),
              )}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
};
