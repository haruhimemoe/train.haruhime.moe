/**
 * @file src/components/maps/SkillBadges.tsx
 * @desc A catalog map's primary skill (accent) and its runner-up (muted), when there is one.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { MapClass } from "@haruhimemoe/analysis";
import { Badge } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";

/** The map's class. */
export type SkillBadgesProps = { value: MapClass };

/**
 * @function SkillBadges
 * @param props {SkillBadgesProps} the class
 * @returns {JSX.Element} one or two badges
 */
export const SkillBadges = ({ value }: SkillBadgesProps) => {
  const t = useTranslations("train.maps.skills");
  return (
    <span className="flex flex-wrap gap-1">
      <Badge tone="accent">{t(value.primary)}</Badge>
      {value.secondary && value.secondary !== value.primary ? (
        <Badge tone="muted">{t(value.secondary)}</Badge>
      ) : null}
    </span>
  );
};
