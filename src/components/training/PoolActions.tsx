/**
 * @file src/components/training/PoolActions.tsx
 * @desc A saved pool's actions: check practice (POST /api/training/pools/[id]/refresh, then reload) and delete (inline confirm, DELETE, then back to /training).
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

"use client";

import { Button, InlineConfirm, Notice } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** The pool. */
export type PoolActionsProps = { poolId: string };

type Status = { tone: "info" | "error"; text: string } | null;

/**
 * @function PoolActions
 * @param props {PoolActionsProps} the pool
 * @returns {JSX.Element} the two actions and their outcome
 */
export const PoolActions = ({ poolId }: PoolActionsProps) => {
  const t = useTranslations("train.training");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const base = `/api/training/pools/${encodeURIComponent(poolId)}`;

  const refresh = async () => {
    setBusy(true);
    try {
      const response = await fetch(`${base}/refresh`, { method: "POST" });
      if (!response.ok) throw new Error(String(response.status));
      const body = (await response.json()) as { checked: number; partial: boolean };
      const key = body.partial ? "refreshPartial" : "refreshDone";
      setStatus({ tone: "info", text: t(key, { checked: body.checked }) });
      router.refresh();
    } catch {
      setStatus({ tone: "error", text: t("refreshFailed") });
    }
    setBusy(false);
  };

  const remove = async () => {
    const response = await fetch(base, { method: "DELETE" });
    if (!response.ok) throw new Error(String(response.status));
    router.push("/training");
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" onClick={refresh} disabled={busy}>
        {busy ? t("refreshing") : t("refresh")}
      </Button>
      <InlineConfirm trigger={t("delete")} question={t("deleteConfirm")} onConfirm={remove} />
      {status ? (
        <Notice tone={status.tone} live>
          {status.text}
        </Notice>
      ) : null}
    </div>
  );
};
