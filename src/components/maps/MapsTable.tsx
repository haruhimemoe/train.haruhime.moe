/**
 * @file src/components/maps/MapsTable.tsx
 * @desc Catalog rows as a table: artist - title [version] linking to osu!, mapper, stars,
 *       length and BPM after mods, and the skill badges.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { formatBpm, formatDuration, formatStars } from "@haruhimemoe/osu/format";
import { Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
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
    | "artist"
    | "title"
    | "version"
    | "mapper"
    | "stars"
    | "lengthSec"
    | "bpm"
    | "class"
  >[];
};

/**
 * @function MapsTable
 * @param props {MapsTableProps} the rows
 * @returns {JSX.Element} the table
 */
export const MapsTable = ({ rows }: MapsTableProps) => {
  const t = useTranslations("train.maps.table");
  return (
    <Table caption={t("caption")} hideCaption scrollLabel={t("caption")}>
      <THead>
        <tr>
          <Th>{t("map")}</Th>
          <Th>{t("mapper")}</Th>
          <Th numeric>{t("stars")}</Th>
          <Th numeric>{t("length")}</Th>
          <Th numeric>{t("bpm")}</Th>
          <Th>{t("skill")}</Th>
        </tr>
      </THead>
      <TBody>
        {rows.map((row) => {
          const name = `${row.artist} - ${row.title} [${row.version}]`;
          return (
            <tr key={row._id}>
              <Th scope="row">
                <a
                  href={`${OSU_BEATMAP_URL}${row.beatmapId}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t("open", { name })}
                  className="font-normal hover:underline"
                >
                  {name}
                </a>
              </Th>
              <Td>{row.mapper}</Td>
              <Td numeric>{formatStars(row.stars)}</Td>
              <Td numeric>{formatDuration(row.lengthSec)}</Td>
              <Td numeric>{formatBpm(row.bpm)}</Td>
              <Td>
                <SkillBadges value={row.class} />
              </Td>
            </tr>
          );
        })}
      </TBody>
    </Table>
  );
};
