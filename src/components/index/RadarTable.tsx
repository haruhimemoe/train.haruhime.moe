/**
 * @file src/components/index/RadarTable.tsx
 * @desc The radar as a table: one row per skill or sub-skill, numeric columns for each value.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import type { RadarTableRow } from "@/utils/radar-views";

/** The caption, the header of the label column, the value headers and the rows. */
export type RadarTableProps = {
  caption: string;
  first: string;
  headers: string[];
  rows: RadarTableRow[];
};

/**
 * @function RadarTable
 * @param props {RadarTableProps} what to show
 * @returns {JSX.Element} the table, named by its caption
 */
export const RadarTable = ({ caption, first, headers, rows }: RadarTableProps) => (
  <Table caption={caption} hideCaption scrollLabel={caption}>
    <THead>
      <tr>
        <Th>{first}</Th>
        {headers.map((h) => (
          <Th key={h} numeric>
            {h}
          </Th>
        ))}
      </tr>
    </THead>
    <TBody>
      {rows.map((row) => (
        <tr key={row.key}>
          <Th scope="row">{row.label}</Th>
          {row.cells.map((cell, i) => (
            <Td key={headers[i] ?? i} numeric>
              {cell}
            </Td>
          ))}
        </tr>
      ))}
    </TBody>
  </Table>
);
