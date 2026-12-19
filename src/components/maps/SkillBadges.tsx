/**
 * @file src/components/maps/SkillBadges.tsx
 * @desc A catalog map's primary skill (accent) and its runner-up (muted), when there is one.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import type { MapClass } from "@haruhimemoe/analysis";
import { Badge } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { currentCategory } from "@/utils/skill-ids";

/** The map's class. */
export type SkillBadgesProps = { value: MapClass };

/**
 * @function SkillBadges
 * @param props {SkillBadgesProps} the class
 * @returns {JSX.Element} one or two badges
 */
export const SkillBadges = ({ value }: SkillBadgesProps) => {
  const t = useTranslations("train.maps.skills");
  // Rows not rated again since analysis 0.3 may hold old classes (speed, stamina, accuracy).
  const primary = currentCategory(value.primary);
  const secondary = currentCategory(value.secondary);
  return (
    <span className="flex flex-wrap gap-1">
      {primary ? <Badge tone="accent">{t(primary)}</Badge> : null}
      {secondary && secondary !== primary ? <Badge tone="muted">{t(secondary)}</Badge> : null}
    </span>
  );
};
