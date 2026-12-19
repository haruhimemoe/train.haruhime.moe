/**
 * @file src/components/periods/SessionForm.tsx
 * @desc Log or edit a practice session: a day inside the period, minutes, focus, maps played
 *       (links or ids), notes and how it felt. Saves with POST /api/periods/[id]/sessions or
 *       PATCH on the session, then refreshes the page.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { Select, Textarea, TextInput } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { FocusOptions } from "@/components/periods/FocusOptions";
import { SaveStatusLine } from "@/components/periods/SaveStatusLine";
import { useSave } from "@/components/periods/useSave";
import { MAX_SESSION_MINUTES, MAX_SESSION_NOTES } from "@/constants/periods";
import { parseMapIds } from "@/utils/period-maps";

/** The period, the session being edited (or nothing) and the day to start on. */
export type SessionFormProps = {
  period: { id: string; start: string; end: string; goals: readonly string[] };
  initial?: {
    id: string;
    date: string;
    minutes: number;
    focus: string;
    maps: readonly number[];
    notes: string;
    feel?: number | null;
  };
  defaultDate: string;
};

/**
 * @function SessionForm
 * @param props {SessionFormProps} the period, the session to edit and the default day
 * @returns {JSX.Element} the form
 */
export const SessionForm = ({ period, initial, defaultDate }: SessionFormProps) => {
  const t = useTranslations("train.periods.session");
  const router = useRouter();
  const { status, error, send, fail } = useSave();
  const [date, setDate] = useState(initial?.date ?? defaultDate);
  const [minutes, setMinutes] = useState(String(initial?.minutes ?? 30));
  const [focus, setFocus] = useState(initial?.focus ?? period.goals[0] ?? "other");
  const [maps, setMaps] = useState(initial?.maps.join("\n") ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [feel, setFeel] = useState(initial?.feel ? String(initial.feel) : "");
  const prefix = initial ? `session-${initial.id}` : `session-new-${period.id}`;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const ids = parseMapIds(maps);
    if (!ids) return fail(t("mapsHint"));
    const body = {
      date,
      minutes: Number(minutes),
      focus,
      maps: ids,
      notes,
      feel: feel ? Number(feel) : null,
    };
    const base = `/api/periods/${period.id}/sessions`;
    const response = await send(
      initial ? `${base}/${initial.id}` : base,
      initial ? "PATCH" : "POST",
      body,
    );
    if (!response) return;
    if (!initial) {
      setMaps("");
      setNotes("");
    }
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextInput
          id={`${prefix}-date`}
          type="date"
          label={t("date")}
          value={date}
          min={period.start}
          max={period.end}
          required
          onChange={(e) => setDate(e.target.value)}
        />
        <TextInput
          id={`${prefix}-minutes`}
          type="number"
          inputMode="numeric"
          label={t("minutes")}
          value={minutes}
          min={1}
          max={MAX_SESSION_MINUTES}
          required
          onChange={(e) => setMinutes(e.target.value)}
        />
        <Select
          id={`${prefix}-focus`}
          label={t("focus")}
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
        >
          <FocusOptions goals={period.goals} />
        </Select>
        <Select
          id={`${prefix}-feel`}
          label={t("feel")}
          value={feel}
          onChange={(e) => setFeel(e.target.value)}
        >
          <option value="">{t("feelNone")}</option>
          {["1", "2", "3", "4", "5"].map((n) => (
            <option key={n} value={n}>
              {t(`feelLevels.${n}` as "feelLevels.1")}
            </option>
          ))}
        </Select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Textarea
          id={`${prefix}-maps`}
          label={t("maps")}
          hint={t("mapsHint")}
          rows={3}
          value={maps}
          onChange={(e) => setMaps(e.target.value)}
        />
        <Textarea
          id={`${prefix}-notes`}
          label={t("notes")}
          rows={3}
          maxLength={MAX_SESSION_NOTES}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <SaveStatusLine
        status={status}
        error={error}
        labels={{
          save: initial ? t("update") : t("save"),
          saving: t("saving"),
          saved: t("saved"),
          failed: t("failed"),
        }}
      />
    </form>
  );
};
