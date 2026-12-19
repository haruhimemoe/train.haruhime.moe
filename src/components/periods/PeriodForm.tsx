/**
 * @file src/components/periods/PeriodForm.tsx
 * @desc Create or edit a training period: name, start and end days, an optional saved pool or
 *       tournament, and 1 to 6 goals. Saves with POST /api/periods or PATCH /api/periods/[id],
 *       then opens the period.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Select, TextInput } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { GoalPicker } from "@/components/periods/GoalPicker";
import { SaveStatusLine } from "@/components/periods/SaveStatusLine";
import { useSave } from "@/components/periods/useSave";

/** The period being edited (or nothing), the player's saved pools and today. */
export type PeriodFormProps = {
  initial?: {
    id: string;
    name: string;
    start: string;
    end: string;
    poolId: string | null;
    tournament: string | null;
    goals: string[];
  };
  pools: readonly { id: string; name: string }[];
  today: string;
};

/**
 * @function PeriodForm
 * @param props {PeriodFormProps} the period to edit, the pools and today
 * @returns {JSX.Element} the form
 */
export const PeriodForm = ({ initial, pools, today }: PeriodFormProps) => {
  const t = useTranslations("train.periods");
  const router = useRouter();
  const { status, error, send, fail } = useSave();
  const [name, setName] = useState(initial?.name ?? "");
  const [start, setStart] = useState(initial?.start ?? today);
  const [end, setEnd] = useState(initial?.end ?? "");
  const [poolId, setPoolId] = useState(initial?.poolId ?? "");
  const [tournament, setTournament] = useState(initial?.tournament ?? "");
  const [goals, setGoals] = useState<string[]>(initial?.goals ?? []);
  const prefix = initial ? `period-${initial.id}` : "period-new";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (goals.length === 0) return fail(t("form.goalsHint"));
    const body = {
      name,
      start,
      end,
      poolId: poolId || null,
      tournament: tournament.trim() || null,
      goals,
    };
    const response = await send(
      initial ? `/api/periods/${initial.id}` : "/api/periods",
      initial ? "PATCH" : "POST",
      body,
    );
    if (!response) return;
    if (initial) router.refresh();
    else router.push(`/training/periods/${((await response.json()) as { id: string }).id}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextInput
        id={`${prefix}-name`}
        label={t("form.name")}
        value={name}
        maxLength={80}
        required
        onChange={(e) => setName(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          id={`${prefix}-start`}
          type="date"
          label={t("form.start")}
          value={start}
          required
          onChange={(e) => setStart(e.target.value)}
        />
        <TextInput
          id={`${prefix}-end`}
          type="date"
          label={t("form.end")}
          value={end}
          min={start}
          required
          onChange={(e) => setEnd(e.target.value)}
        />
        <Select
          id={`${prefix}-pool`}
          label={t("form.pool")}
          value={poolId}
          onChange={(e) => setPoolId(e.target.value)}
        >
          <option value="">{t("form.noPool")}</option>
          {pools.map((pool) => (
            <option key={pool.id} value={pool.id}>
              {pool.name}
            </option>
          ))}
        </Select>
        <TextInput
          id={`${prefix}-tournament`}
          label={t("form.tournament")}
          hint={t("form.tournamentHint")}
          value={tournament}
          maxLength={80}
          onChange={(e) => setTournament(e.target.value)}
        />
      </div>
      <GoalPicker idPrefix={prefix} value={goals} onChange={setGoals} />
      <SaveStatusLine
        status={status}
        error={error}
        labels={{
          save: t("form.save"),
          saving: t("form.saving"),
          saved: t("form.saved"),
          failed: t("form.failed"),
        }}
      />
    </form>
  );
};
