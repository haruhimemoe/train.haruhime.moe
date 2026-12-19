/**
 * @file src/components/periods/DeleteButton.tsx
 * @desc Deletes a period or a session after an inline confirm, then goes to a page (or
 *       refreshes the current one).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { InlineConfirm, Notice } from "@haruhimemoe/ui";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** What to delete, what the confirm asks, and where to go after. */
export type DeleteButtonProps = {
  url: string;
  kind: "period" | "session";
  question: string;
  then?: string;
};

/**
 * @function DeleteButton
 * @param props {DeleteButtonProps} the delete
 * @returns {JSX.Element} a delete button with a confirm
 */
export const DeleteButton = ({ url, kind, question, then }: DeleteButtonProps) => {
  const t = useTranslations("train.periods.delete");
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const remove = async () => {
    setFailed(false);
    const response = await fetch(url, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setFailed(true);
      throw new Error("delete failed");
    }
    if (then) router.push(then);
    router.refresh();
  };
  return (
    <div className="flex flex-col gap-2">
      <InlineConfirm
        trigger={t(kind)}
        question={question}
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
