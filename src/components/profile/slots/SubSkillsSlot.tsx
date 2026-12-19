/**
 * @file src/components/profile/slots/SubSkillsSlot.tsx
 * @desc Sub-skills per skill: one disclosure per skill with each sub-skill's rating, index,
 *       score count, a plain line and the scores that drive it. Shown on ok profiles only.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { parentOf, SKILLS, SUB_SKILL_IDS } from "@haruhimemoe/analysis";
import { Card, Text } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import type { SlotProps } from "@/components/profile/slots/types";
import { SubSkillGroup } from "@/components/subskills/SubSkillGroup";

/**
 * @function SubSkillsSlot
 * @param props {SlotProps} the profile result and whether it is the player's own page
 * @returns {JSX.Element | null} the sub-skills card; null unless the profile is ok
 */
export const SubSkillsSlot = ({ result }: SlotProps) => {
  const t = useTranslations("train.subskills");
  if (result.status !== "ok") return null;
  const subs = result.subSkills;
  const names = new Map(
    result.scores.map((s) => [s.scoreId, `${s.artist} - ${s.title} [${s.version}]`]),
  );
  return (
    <Card title={t("title")} id="sub-skills">
      <div className="flex flex-col gap-3">
        <Text size="sm" tone="muted">
          {t("lead")}
        </Text>
        {subs ? (
          SKILLS.map((skill) => (
            <SubSkillGroup
              key={skill}
              skill={skill}
              reads={SUB_SKILL_IDS.filter((id) => parentOf(id) === skill).map(
                (id) => [id, subs[id]] as const,
              )}
              names={names}
            />
          ))
        ) : (
          <Text tone="muted">{t("empty")}</Text>
        )}
      </div>
    </Card>
  );
};
