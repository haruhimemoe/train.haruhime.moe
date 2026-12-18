/**
 * @file src/components/training/MapCell.tsx
 * @desc A pool map's name cell: artist - title [version] linked to osu!, and its mapper. Falls back to the beatmap id when osu! sent no names.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { TextLink } from "@haruhimemoe/ui";
import type { PoolMapMeta } from "@/services/training-view";

/** The map. */
export type MapCellProps = { beatmapId: number; meta: PoolMapMeta | undefined };

/**
 * @function MapCell
 * @param props {MapCellProps} the map
 * @returns {JSX.Element} the linked name and mapper
 */
export const MapCell = ({ beatmapId, meta }: MapCellProps) => {
  const href = `https://osu.ppy.sh/beatmaps/${beatmapId}`;
  if (!meta) return <TextLink href={href}>{`#${beatmapId}`}</TextLink>;
  return (
    <>
      <TextLink href={href} className="block">
        {`${meta.artist} - ${meta.title} [${meta.version}]`}
      </TextLink>
      <span className="block text-c3 text-xs">{meta.mapper}</span>
    </>
  );
};
