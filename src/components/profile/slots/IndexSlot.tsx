/**
 * @file src/components/profile/slots/IndexSlot.tsx
 * @desc The skill index summary in the profile header: the radar of the six skills (and
 *       sub-skills when read) on 0 to 100, with a table view, the index line and the note that
 *       the tourney tier is for tourney prep.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { weakestSkill } from "@haruhimemoe/analysis";
import { Card, Text } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { IndexLine } from "@/components/index/IndexLine";
import { RadarPanel } from "@/components/index/RadarPanel";
import type { SlotProps } from "@/components/profile/slots/types";
import { WEAK_SKILL_MIN_CONFIDENCE } from "@/constants/catalog";
import { SKILL_COPY } from "@/constants/profile";
import { type IndexT, radarView } from "@/utils/radar-views";
import { hasSubIndex, skillAxes, staminaNote, subSkillAxes } from "@/utils/skill-index";

const skillName = (skill: string): string =>
  SKILL_COPY[skill as keyof typeof SKILL_COPY]?.name ?? skill;

/**
 * @function IndexSlot
 * @param props {SlotProps} the profile result and whether it is the player's own page
 * @returns {Promise<JSX.Element | null>} the index card; nothing without a profile
 */
export const IndexSlot = async ({ result }: SlotProps) => {
  if (result.status !== "ok") return null;
  const t = (await getTranslations("train.index")) as unknown as IndexT;
  const { index, subSkills, samples } = result;
  if (!index) {
    return (
      <Card title={t("title")}>
        <Text tone="muted">{t("none")}</Text>
      </Card>
    );
  }
  const name = result.user.username;
  const weak = weakestSkill(index, WEAK_SKILL_MIN_CONFIDENCE);
  const weakIndex = weak ? index.skills[weak]?.index : undefined;
  const skills = radarView([{ name, axes: skillAxes(index) }], skillName, t);
  const subs =
    subSkills && hasSubIndex(subSkills)
      ? radarView([{ name, axes: subSkillAxes(subSkills) }], skillName, t)
      : null;
  return (
    <Card title={t("title")}>
      <div className="flex flex-col gap-4">
        <IndexLine
          stars={index.stars}
          weakest={
            weak && weakIndex !== undefined ? { name: skillName(weak), index: weakIndex } : null
          }
          stamina={staminaNote(samples)}
        />
        <RadarPanel skills={skills} subSkills={subs} />
        <Text size="sm" tone="muted">
          {t("tourneyNote")}
        </Text>
      </div>
    </Card>
  );
};
