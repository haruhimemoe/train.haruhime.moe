/**
 * @file src/components/maps/MapsForYou.tsx
 * @desc The maps-for-you slot on /me: the player's lowest skill index (confidence 0.3 or more), and up
 *       to 10 catalog maps led by it near their usual stars that fit as playable or a stretch.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { Card, Text, TextLink } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { MapsTable } from "@/components/maps/MapsTable";
import { WEAK_SKILL_ROWS } from "@/constants/catalog";
import { readSkillMaps } from "@/services/catalog-read";
import type { ProfileWithSamples } from "@/services/profile";
import { practiceFits, starWindow, weakSkill } from "@/utils/weak-skill";

/** The signed-in player's profile (status "ok" only). */
export type MapsForYouProps = { result: Extract<ProfileWithSamples, { status: "ok" }> };

/**
 * @function MapsForYou
 * @param props {MapsForYouProps} the profile
 * @returns {Promise<JSX.Element>} a card with the maps, or why there are none
 */
export const MapsForYou = async ({ result }: MapsForYouProps) => {
  const t = await getTranslations("train.maps");
  const ti = await getTranslations("train.index");
  const skill = weakSkill(result.profile);
  const index = skill ? result.index?.skills[skill]?.index : undefined;
  const window = starWindow(result.profile);
  if (!skill || !window || index === undefined)
    return (
      <Card title={t("forYou.title")}>
        <Text tone="muted">{t("forYou.noSkill")}</Text>
      </Card>
    );
  const name = t(`skills.${skill}`);
  const candidates = await readSkillMaps(skill, window);
  const fits = practiceFits(
    result.profile,
    candidates.map((row) => ({
      key: row._id,
      map: row.map,
      mods: row.mods,
      ...(row.shape ? { shape: row.shape } : {}),
    })),
    WEAK_SKILL_ROWS,
  );
  const byId = new Map(candidates.map((row) => [row._id, row]));
  const rows = fits.flatMap((fit) => byId.get(fit.key) ?? []);
  const href = `/maps?skill=${skill}&stars=${Math.floor(window.min * 2) / 2}-${Math.ceil(window.max * 2) / 2}${window.bucket === "NM" ? "" : `&mods=${window.bucket}`}`;
  return (
    <Card title={t("forYou.title")}>
      <div className="flex flex-col gap-3">
        <Text tone="muted">
          {`${ti("weakest", { skill: name.toLowerCase(), index })} ${ti("mapsLead", { skill: name.toLowerCase() })}`}
        </Text>
        {rows.length > 0 ? (
          <MapsTable rows={rows} />
        ) : (
          <Text>{t("forYou.none", { skill: name.toLowerCase() })}</Text>
        )}
        <TextLink href={href}>{t("forYou.browse", { skill: name })}</TextLink>
      </div>
    </Card>
  );
};
