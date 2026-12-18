/**
 * @file src/components/scout/ScoutForm.tsx
 * @desc The scout form: two osu! usernames or ids, sent to /scout, which opens /scout/<you>/vs/<them>.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Button, Notice, TextInput } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";

/** The names already typed, and whether the last submit was missing one. */
export type ScoutFormProps = { a?: string | undefined; b?: string | undefined; missing?: boolean };

/**
 * @function ScoutForm
 * @param props {ScoutFormProps} the names to fill in
 * @returns {Promise<JSX.Element>} a GET form with both names
 */
export const ScoutForm = async ({ a = "", b = "", missing = false }: ScoutFormProps) => {
  const t = await getTranslations("train.scout");
  return (
    <form action="/scout" method="get" className="flex flex-col gap-4">
      {missing ? <Notice tone="warning">{t("missing")}</Notice> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput
          id="scout-a"
          name="a"
          label={t("you")}
          defaultValue={a}
          maxLength={32}
          required
        />
        <TextInput
          id="scout-b"
          name="b"
          label={t("them")}
          defaultValue={b}
          maxLength={32}
          required
        />
      </div>
      <div>
        <Button type="submit">{t("compare")}</Button>
      </div>
    </form>
  );
};
