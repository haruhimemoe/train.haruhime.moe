/**
 * @file src/components/teams/PoolPicker.tsx
 * @desc A plain GET form (works without JavaScript) to choose a saved pool and, on the draft page, an opponent team.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Button, Select } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import type { PoolChoice } from "@/services/team-pools";

/** The choices and what's chosen now. */
export type PoolPickerProps = {
  action: string;
  pools: readonly PoolChoice[];
  pool?: string | undefined;
  opponents?: readonly { id: string; name: string }[];
  opponent?: string | undefined;
};

/**
 * @function PoolPicker
 * @param props {PoolPickerProps} the form target, pools and opponents
 * @returns {Promise<JSX.Element>} the form
 */
export const PoolPicker = async ({ action, pools, pool, opponents, opponent }: PoolPickerProps) => {
  const t = await getTranslations("train.teams");
  return (
    <form method="get" action={action} className="flex flex-wrap items-end gap-3">
      {opponents ? (
        <Select
          id="draft-opponent"
          name="opponent"
          label={t("draft.opponent")}
          defaultValue={opponent ?? ""}
        >
          <option value="">{t("pool.none")}</option>
          {opponents.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </Select>
      ) : null}
      <Select id="team-pool" name="pool" label={t("pool.label")} defaultValue={pool ?? ""}>
        <option value="">{t("pool.none")}</option>
        {pools.map((p) => (
          <option key={p.id} value={p.id}>
            {`${p.name} (${p.maps})`}
          </option>
        ))}
      </Select>
      <Button type="submit" variant="secondary">
        {t("pool.choose")}
      </Button>
    </form>
  );
};
