/**
 * @file src/components/profile/BucketTable.tsx
 * @desc The mod bucket table: per bucket how many scores, the usual star rating and accuracy of passes, and the last time it was played.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { BUCKETS, type Profile } from "@haruhimemoe/analysis";
import { ModBadge, Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import { BUCKET_COPY } from "@/constants/profile";
import { dateOnly, fixed, percent } from "@/utils/format";

/** The profile's bucket reads. */
export type BucketTableProps = { buckets: Profile["buckets"] };

/**
 * @function BucketTable
 * @param props {BucketTableProps} the reads
 * @returns {JSX.Element} one row per bucket the player has scores in
 */
export const BucketTable = ({ buckets }: BucketTableProps) => {
  return (
    <Table caption="By mod" hideCaption scrollLabel="By mod">
      <THead>
        <tr>
          <Th>Mods</Th>
          <Th numeric>Scores</Th>
          <Th numeric>Usual stars</Th>
          <Th numeric>Usual accuracy</Th>
          <Th>Last played</Th>
        </tr>
      </THead>
      <TBody>
        {BUCKETS.flatMap((bucket) => {
          const read = buckets[bucket];
          if (!read) return [];
          return [
            <tr key={bucket}>
              <Th scope="row">
                <span className="flex items-center gap-2">
                  <ModBadge mod={bucket} />
                  <span className="font-normal">{BUCKET_COPY[bucket]}</span>
                </span>
              </Th>
              <Td numeric>{read.count}</Td>
              <Td numeric>{fixed(read.stars)}</Td>
              <Td numeric>{read.accuracy > 0 ? percent(read.accuracy, 2) : "-"}</Td>
              <Td>{dateOnly(read.lastPlayed)}</Td>
            </tr>,
          ];
        })}
      </TBody>
    </Table>
  );
};
