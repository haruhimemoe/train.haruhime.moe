/**
 * @file src/components/matches/MatchForm.tsx
 * @desc The match form: an mp link or id, sent to /matches, which opens /matches/<id>.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Button, Notice, TextInput } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";

/** What was typed, and whether it wasn't a match. */
export type MatchFormProps = { value?: string | undefined; invalid?: boolean };

/**
 * @function MatchForm
 * @param props {MatchFormProps} the typed value
 * @returns {Promise<JSX.Element>} a GET form with one field
 */
export const MatchForm = async ({ value = "", invalid = false }: MatchFormProps) => {
  const t = await getTranslations("train.scout.matches");
  return (
    <form action="/matches" method="get" className="flex flex-col gap-4">
      {invalid ? <Notice tone="warning">{t("invalid")}</Notice> : null}
      <TextInput
        id="match"
        name="match"
        label={t("input")}
        placeholder="https://osu.ppy.sh/mp/123456789"
        defaultValue={value}
        maxLength={200}
        required
      />
      <div>
        <Button type="submit">{t("read")}</Button>
      </div>
    </form>
  );
};
