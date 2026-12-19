/**
 * @file src/components/scout/ScoutRadar.tsx
 * @desc The scout's skill index overlay: both players on one radar, both indexed at the first
 *       player's usual stars so the scale is shared.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { type Profile, profileIndexAt, usualStars } from "@haruhimemoe/analysis";
import { Card, Text } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { RadarPanel } from "@/components/index/RadarPanel";
import { SKILL_COPY } from "@/constants/profile";
import { fixed } from "@/utils/format";
import { type IndexT, radarView } from "@/utils/radar-views";
import { skillAxes } from "@/utils/skill-index";

/** Both players: their names and profiles, first one sets the scale. */
export type ScoutRadarProps = {
  a: { name: string; profile: Profile };
  b: { name: string; profile: Profile };
};

const skillName = (skill: string): string =>
  SKILL_COPY[skill as keyof typeof SKILL_COPY]?.name ?? skill;

/**
 * @function ScoutRadar
 * @param props {ScoutRadarProps} the two players
 * @returns {Promise<JSX.Element>} the overlay card, or why there is no shared scale
 */
export const ScoutRadar = async ({ a, b }: ScoutRadarProps) => {
  const t = (await getTranslations("train.index")) as unknown as IndexT;
  const stars = usualStars(a.profile);
  if (stars === null) {
    return (
      <Card title={t("title")}>
        <Text tone="muted">{t("scoutNone", { name: a.name })}</Text>
      </Card>
    );
  }
  const view = radarView(
    [
      { name: a.name, axes: skillAxes(profileIndexAt(a.profile, stars)) },
      { name: b.name, axes: skillAxes(profileIndexAt(b.profile, stars)) },
    ],
    skillName,
    t,
  );
  return (
    <Card title={t("title")}>
      <div className="flex flex-col gap-3">
        <Text size="sm" tone="muted">
          {`${t("scoutLead", { stars: fixed(stars), name: a.name })} ${t("explain")}`}
        </Text>
        <RadarPanel skills={view} subSkills={null} />
      </div>
    </Card>
  );
};
