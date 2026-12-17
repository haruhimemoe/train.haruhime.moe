/**
 * @file src/utils/adjustments-form.ts
 * @desc Between the notes form and the stored notes: a day range (YYYY-MM-DD) to whole UTC days and back, and the form's state to a request body. Pure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import type { Adjustments, Bucket, Claim, Skill } from "@haruhimemoe/analysis";

/** One off-day row in the form. */
export type DayRange = { from: string; to: string; reason: string };

/** The form's state. */
export type FormState = {
  ranges: DayRange[];
  ignoreChokes: Bucket[];
  claims: Partial<Record<Skill, Claim>>;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @function toFormState
 * @param adjustments {Adjustments} saved notes
 * @returns {FormState} the form's starting state; ranges show their UTC days
 */
export const toFormState = (adjustments: Adjustments): FormState => ({
  ranges: (adjustments.excludeRanges ?? []).map((r) => ({
    from: r.from.slice(0, 10),
    to: r.to.slice(0, 10),
    reason: r.reason ?? "",
  })),
  ignoreChokes: [...(adjustments.ignoreChokes ?? [])],
  claims: { ...(adjustments.claims ?? {}) },
});

/**
 * @function toBody
 * @param state {FormState} the form
 * @returns {Adjustments} the request body: each range from the start of its first UTC day to
 *          the end of its last; rows without both days are dropped, a blank reason is left out
 */
export const toBody = (state: FormState): Adjustments => {
  const ranges = state.ranges
    .filter((r) => DAY.test(r.from) && DAY.test(r.to))
    .map((r) => ({
      from: `${r.from}T00:00:00.000Z`,
      to: `${r.to}T23:59:59.999Z`,
      ...(r.reason.trim() ? { reason: r.reason.trim() } : {}),
    }));
  return { excludeRanges: ranges, ignoreChokes: state.ignoreChokes, claims: state.claims };
};
