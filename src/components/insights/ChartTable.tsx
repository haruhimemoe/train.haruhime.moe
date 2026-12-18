/**
 * @file src/components/insights/ChartTable.tsx
 * @desc A chart's text alternative: a table for screen readers only, with the same values the chart draws.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

/** A caption, the column headers and rows of cells. */
export type ChartTableProps = {
  caption: string;
  headers: readonly string[];
  rows: readonly (readonly (string | number)[])[];
};

/**
 * @function ChartTable
 * @param props {ChartTableProps} what the chart shows, as a table
 * @returns {JSX.Element} a visually hidden table
 */
export const ChartTable = ({ caption, headers, rows }: ChartTableProps) => (
  <table className="sr-only">
    <caption>{caption}</caption>
    <thead>
      <tr>
        {headers.map((h) => (
          <th key={h} scope="col">
            {h}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={String(row[0])}>
          {row.map((cell, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: columns are fixed
            <td key={i}>{cell}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
