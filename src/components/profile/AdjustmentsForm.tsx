/**
 * @file src/components/profile/AdjustmentsForm.tsx
 * @desc The signed-in player's notes form: off days, mod groups whose chokes don't count, and how they rate each skill. Saves with PUT /api/adjustments, then reloads the page so the profile reads with them.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { type Adjustments, BUCKETS, type Claim, SKILLS } from "@haruhimemoe/analysis";
import { Button, Checkbox, Notice, Select } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { RangeRows } from "@/components/profile/RangeRows";
import { BUCKET_COPY, CLAIM_OPTIONS, SKILL_COPY } from "@/constants/profile";
import { type FormState, toBody, toFormState } from "@/utils/adjustments-form";

/** The saved notes the form starts from. */
export type AdjustmentsFormProps = { initial: Adjustments };

/**
 * @function AdjustmentsForm
 * @param props {AdjustmentsFormProps} the saved notes
 * @returns {JSX.Element} the form
 */
export const AdjustmentsForm = ({ initial }: AdjustmentsFormProps) => {
  const router = useRouter();
  const [state, setState] = useState<FormState>(() => toFormState(initial));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  const toggleBucket = (bucket: (typeof BUCKETS)[number], on: boolean) =>
    setState((s) => ({
      ...s,
      ignoreChokes: on ? [...s.ignoreChokes, bucket] : s.ignoreChokes.filter((b) => b !== bucket),
    }));

  const setClaim = (skill: (typeof SKILLS)[number], value: string) =>
    setState((s) => {
      const claims = { ...s.claims };
      if (value) claims[skill] = value as Claim;
      else delete claims[skill];
      return { ...s, claims };
    });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("saving");
    try {
      const response = await fetch("/api/adjustments", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(toBody(state)),
      });
      setStatus(response.ok ? "saved" : "failed");
      if (response.ok) router.refresh();
    } catch {
      setStatus("failed");
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">Off days</legend>
        <RangeRows
          ranges={state.ranges}
          onChange={(ranges) => setState((s) => ({ ...s, ranges }))}
        />
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">Chokes that don't count</legend>
        {BUCKETS.map((bucket) => (
          <Checkbox
            key={bucket}
            id={`chokes-${bucket}`}
            label={`${BUCKET_COPY[bucket]} (${bucket})`}
            checked={state.ignoreChokes.includes(bucket)}
            onChange={(e) => toggleBucket(bucket, e.target.checked)}
          />
        ))}
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 font-bold">How you rate yourself</legend>
        {SKILLS.map((skill) => (
          <Select
            key={skill}
            id={`claim-${skill}`}
            label={SKILL_COPY[skill].name}
            value={state.claims[skill] ?? ""}
            onChange={(e) => setClaim(skill, e.target.value)}
          >
            {CLAIM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        ))}
      </fieldset>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? "Saving…" : "Save notes"}
        </Button>
        {status === "saved" ? <Notice live>Saved.</Notice> : null}
        {status === "failed" ? (
          <Notice tone="error" live>
            Saving failed. Check the days and try again.
          </Notice>
        ) : null}
      </div>
    </form>
  );
};
