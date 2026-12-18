/**
 * @file src/components/teams/DeleteTeamButton.tsx
 * @desc Deletes a team after a confirm (DELETE /api/teams/[id]), then goes back to /teams.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

"use client";

import { InlineConfirm, Notice } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** The team to delete. */
export type DeleteTeamButtonProps = { id: string; name: string };

/**
 * @function DeleteTeamButton
 * @param props {DeleteTeamButtonProps} the team
 * @returns {JSX.Element} a delete button with a confirm
 */
export const DeleteTeamButton = ({ id, name }: DeleteTeamButtonProps) => {
  const t = useTranslations("train.teams.delete");
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const remove = async () => {
    setFailed(false);
    const response = await fetch(`/api/teams/${id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setFailed(true);
      throw new Error("delete failed");
    }
    router.push("/teams");
    router.refresh();
  };
  return (
    <div className="flex flex-col gap-2">
      <InlineConfirm
        trigger={t("button")}
        question={name}
        confirmLabel={t("confirm")}
        cancelLabel={t("cancel")}
        onConfirm={remove}
      />
      {failed ? (
        <Notice tone="error" live>
          {t("failed")}
        </Notice>
      ) : null}
    </div>
  );
};
