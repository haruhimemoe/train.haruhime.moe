/**
 * @file src/components/training/PreviewForm.tsx
 * @desc Try a pool for any player without saving: a plain GET form to /training/preview with the pool and an osu! username.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Button, Textarea, TextInput } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";

/** Values to start from (a preview page refills its own form). */
export type PreviewFormProps = { pool?: string; username?: string };

/**
 * @function PreviewForm
 * @param props {PreviewFormProps} the values to start from
 * @returns {Promise<JSX.Element>} the form
 */
export const PreviewForm = async ({ pool = "", username = "" }: PreviewFormProps) => {
  const t = await getTranslations("train.training");
  return (
    <form action="/training/preview" method="get" className="flex flex-col gap-4">
      <Textarea
        id="preview-pool"
        name="pool"
        label={t("poolLabel")}
        hint={t("poolHint")}
        rows={8}
        required
        maxLength={6000}
        defaultValue={pool}
      />
      <TextInput
        id="preview-user"
        name="u"
        label={t("usernameLabel")}
        required
        maxLength={32}
        autoComplete="off"
        defaultValue={username}
      />
      <div>
        <Button type="submit">{t("preview")}</Button>
      </div>
    </form>
  );
};
