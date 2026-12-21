/**
 * @file src/components/training/ImportPoolForm.tsx
 * @desc The signed-in player's pool import: a paste or a pools.haruhime.moe link and an optional name. Saves with POST /api/training/pools, then opens the saved pool; shows the reason and bad lines when nothing reads.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

"use client";

import { Button, Notice, Textarea, TextInput } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { BadLines } from "@/components/training/BadLines";
import { POOL_PLACEHOLDER } from "@/constants/training";
import type { PoolTextError } from "@/utils/pool-text";

type Failure = { message: string; errors: PoolTextError[] };

/**
 * @function ImportPoolForm
 * @returns {JSX.Element} the import form
 */
export const ImportPoolForm = () => {
  const t = useTranslations("train.training");
  const router = useRouter();
  const [pool, setPool] = useState("");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFailure(null);
    try {
      const response = await fetch("/api/training/pools", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pool, ...(name.trim() ? { name: name.trim() } : {}) }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
        errors?: PoolTextError[];
      };
      if (response.ok && body.id) {
        router.push(`/training/${body.id}`);
        return;
      }
      const message = response.status === 409 ? t("full") : (body.error ?? t("saveFailed"));
      setFailure({ message, errors: body.errors ?? [] });
    } catch {
      setFailure({ message: t("saveFailed"), errors: [] });
    }
    setSaving(false);
  };

  return (
    <form onSubmit={submit} className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <Textarea
        id="training-pool"
        label={t("poolLabel")}
        hint={t("poolHint")}
        rows={7}
        placeholder={POOL_PLACEHOLDER}
        className="font-mono text-sm"
        wrapperClassName="lg:row-span-3"
        required
        value={pool}
        onChange={(e) => setPool(e.target.value)}
      />
      <TextInput
        id="training-name"
        label={t("nameLabel")}
        maxLength={80}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="flex items-center gap-3 lg:col-start-2">
        <Button type="submit" disabled={saving}>
          {saving ? t("saving") : t("save")}
        </Button>
      </div>
      {failure ? (
        <div className="col-span-full flex flex-col gap-2">
          <Notice tone="error" live>
            {failure.message}
          </Notice>
          <BadLines errors={failure.errors} />
        </div>
      ) : null}
    </form>
  );
};
