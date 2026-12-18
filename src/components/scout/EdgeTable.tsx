/**
 * @file src/components/scout/EdgeTable.tsx
 * @desc One table of edges between two players (skills or mod buckets): both values, the gap and who it favours.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import type { Edge } from "@haruhimemoe/analysis";
import { Badge, Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import type { ReactNode } from "react";
import { fixed } from "@/utils/format";

/** One row: a key, its label and the edge. */
export type EdgeRow = { key: string; label: ReactNode; edge: Edge };

/** The rows, both players' names and the column headings. */
export type EdgeTableProps = {
  caption: string;
  first: string;
  a: string;
  b: string;
  rows: readonly EdgeRow[];
  labels: { gap: string; favours: string; even: string };
};

/**
 * @function EdgeTable
 * @param props {EdgeTableProps} the rows and names
 * @returns {JSX.Element} one row per edge, the favoured side as a badge
 */
export const EdgeTable = ({ caption, first, a, b, rows, labels }: EdgeTableProps) => (
  <Table caption={caption} hideCaption scrollLabel={caption}>
    <THead>
      <tr>
        <Th>{first}</Th>
        <Th numeric>{a}</Th>
        <Th numeric>{b}</Th>
        <Th numeric>{labels.gap}</Th>
        <Th>{labels.favours}</Th>
      </tr>
    </THead>
    <TBody>
      {rows.map(({ key, label, edge }) => (
        <tr key={key}>
          <Th scope="row">{label}</Th>
          <Td numeric>{fixed(edge.a)}</Td>
          <Td numeric>{fixed(edge.b)}</Td>
          <Td numeric>{fixed(Math.abs(edge.diff))}</Td>
          <Td>
            {edge.favours === "even" ? (
              <Badge tone="muted">{labels.even}</Badge>
            ) : (
              <Badge tone={edge.favours === "a" ? "accent" : "warning"}>
                {edge.favours === "a" ? a : b}
              </Badge>
            )}
          </Td>
        </tr>
      ))}
    </TBody>
  </Table>
);
