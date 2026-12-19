/**
 * @file src/components/maps/MapsTable.tsx
 * @desc Catalog rows as ui MapCard rows: cover, artist - title [version] linking to osu!, mapper,
 *       stars and stats after mods, the mods and the skill badges.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { MapCard, ModBadge } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { SkillBadges } from "@/components/maps/SkillBadges";
import { OSU_BEATMAP_URL } from "@/constants/catalog";
import type { CatalogRow } from "@/utils/catalog-rows";

/** The rows to show. */
export type MapsTableProps = {
  rows: readonly Pick<
    CatalogRow,
    | "_id"
    | "beatmapId"
    | "setId"
    | "status"
    | "artist"
    | "title"
    | "version"
    | "mapper"
    | "mods"
    | "stars"
    | "lengthSec"
    | "bpm"
    | "ar"
    | "od"
    | "cs"
    | "class"
  >[];
};

/**
 * @function MapsTable
 * @param props {MapsTableProps} the rows
 * @returns {JSX.Element} a list of map rows
 */
export const MapsTable = ({ rows }: MapsTableProps) => {
  const t = useTranslations("train.maps.table");
  return (
    <ul aria-label={t("caption")} className="flex flex-col gap-2">
      {rows.map((row) => (
        <MapCard
          key={row._id}
          as="li"
          layout="row"
          density="compact"
          beatmapId={row.beatmapId}
          map={{
            beatmapsetId: row.setId,
            artist: row.artist,
            title: row.title,
            version: row.version,
            creator: row.mapper,
            status: row.status,
          }}
          stars={row.stars}
          stats={{
            cs: row.cs,
            ar: row.ar,
            od: row.od,
            bpm: row.bpm,
            lengthSeconds: row.lengthSec,
          }}
          href={`${OSU_BEATMAP_URL}${row.beatmapId}`}
          newTab
          titleAs="h3"
          badges={
            <>
              {row.mods.map((mod) => (
                <ModBadge key={mod} mod={mod} />
              ))}
              <SkillBadges value={row.class} />
            </>
          }
        />
      ))}
    </ul>
  );
};
