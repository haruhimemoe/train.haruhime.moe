/**
 * @file src/components/profile/RangeRows.tsx
 * @desc The off-day rows of the notes form: from and to days, a reason, and a remove button per row.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Button, TextInput } from "@haruhimemoe/ui";
import type { DayRange } from "@/utils/adjustments-form";

/** The rows and how to change them. */
export type RangeRowsProps = { ranges: DayRange[]; onChange: (ranges: DayRange[]) => void };

/**
 * @function RangeRows
 * @param props {RangeRowsProps} the rows and the change handler
 * @returns {JSX.Element} one fieldset per row, then "Add an off day"
 */
export const RangeRows = ({ ranges, onChange }: RangeRowsProps) => {
  const set = (i: number, patch: Partial<DayRange>) =>
    onChange(ranges.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="flex flex-col gap-3">
      {ranges.map((range, i) => (
        <fieldset
          // Rows have no id of their own; their place is their identity while editing.
          // biome-ignore lint/suspicious/noArrayIndexKey: see above
          key={i}
          className="flex flex-wrap items-end gap-3"
        >
          <legend className="sr-only">{`Off day ${i + 1}`}</legend>
          <TextInput
            id={`range-${i}-from`}
            label="From"
            type="date"
            value={range.from}
            onChange={(e) => set(i, { from: e.target.value })}
          />
          <TextInput
            id={`range-${i}-to`}
            label="To"
            type="date"
            value={range.to}
            onChange={(e) => set(i, { to: e.target.value })}
          />
          <TextInput
            id={`range-${i}-reason`}
            label="Why (optional)"
            maxLength={200}
            value={range.reason}
            onChange={(e) => set(i, { reason: e.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            onClick={() => onChange(ranges.filter((_, j) => j !== i))}
          >
            Remove
          </Button>
        </fieldset>
      ))}
      <div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => onChange([...ranges, { from: "", to: "", reason: "" }])}
        >
          Add an off day
        </Button>
      </div>
    </div>
  );
};
