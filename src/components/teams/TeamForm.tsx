/**
 * @file src/components/teams/TeamForm.tsx
 * @desc Create or edit a team: name, ours or an opponent, and 2 to 8 osu! usernames (one per line). Saves with POST /api/teams or PATCH /api/teams/[id], then opens the team.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

"use client";

import { Button, Notice, Select, Textarea, TextInput } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";

/** The team being edited, or nothing for a new one. */
export type TeamFormProps = {
  initial?: { id: string; name: string; kind: "ours" | "opponent"; members: string[] };
};

const readError = async (response: Response): Promise<string | null> => {
  try {
    const body = (await response.json()) as { error?: { message?: unknown } };
    return typeof body.error?.message === "string" ? body.error.message : null;
  } catch {
    return null;
  }
};

/**
 * @function TeamForm
 * @param props {TeamFormProps} the team to edit, if any
 * @returns {JSX.Element} the form
 */
export const TeamForm = ({ initial }: TeamFormProps) => {
  const t = useTranslations("train.teams");
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [kind, setKind] = useState(initial?.kind ?? "ours");
  const [members, setMembers] = useState(initial?.members.join("\n") ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [error, setError] = useState<string | null>(null);
  const prefix = initial ? `team-${initial.id}` : "team-new";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("saving");
    setError(null);
    const body = {
      name,
      kind,
      members: members
        .split(/[\n,]/)
        .map((m) => m.trim())
        .filter(Boolean),
    };
    try {
      const response = await fetch(initial ? `/api/teams/${initial.id}` : "/api/teams", {
        method: initial ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        setError(await readError(response));
        setStatus("failed");
        return;
      }
      setStatus("saved");
      if (initial) router.refresh();
      else router.push(`/teams/${((await response.json()) as { id: string }).id}`);
    } catch {
      setStatus("failed");
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          id={`${prefix}-name`}
          label={t("form.name")}
          value={name}
          maxLength={60}
          required
          onChange={(e) => setName(e.target.value)}
        />
        <Select
          id={`${prefix}-kind`}
          label={t("form.kind")}
          value={kind}
          onChange={(e) => setKind(e.target.value === "opponent" ? "opponent" : "ours")}
        >
          <option value="ours">{t("kind.ours")}</option>
          <option value="opponent">{t("kind.opponent")}</option>
        </Select>
      </div>
      <Textarea
        id={`${prefix}-members`}
        label={t("form.members")}
        hint={t("form.membersHint")}
        rows={5}
        required
        value={members}
        onChange={(e) => setMembers(e.target.value)}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? t("form.saving") : t("form.save")}
        </Button>
        {status === "saved" ? <Notice live>{t("form.saved")}</Notice> : null}
        {status === "failed" ? (
          <Notice tone="error" live>
            {error ?? t("form.failed")}
          </Notice>
        ) : null}
      </div>
    </form>
  );
};
