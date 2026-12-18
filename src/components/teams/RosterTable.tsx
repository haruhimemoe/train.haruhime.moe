/**
 * @file src/components/teams/RosterTable.tsx
 * @desc Every player with a profile and their rating per skill, the team's best in each column marked.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { type Member, SKILLS } from "@haruhimemoe/analysis";
import { Table, TBody, Td, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import { SKILL_COPY } from "@/constants/profile";
import { fixed } from "@/utils/format";

/** The players with a profile. */
export type RosterTableProps = { members: readonly Member[] };

/**
 * @function RosterTable
 * @param props {RosterTableProps} the players
 * @returns {Promise<JSX.Element>} one row per player, one column per skill
 */
export const RosterTable = async ({ members }: RosterTableProps) => {
  const t = await getTranslations("train.teams.roster");
  const best = Object.fromEntries(
    SKILLS.map((s) => [s, Math.max(...members.map((m) => m.profile.skills[s].rating))]),
  );
  return (
    <Table caption={t("title")} hideCaption scrollLabel={t("title")}>
      <THead>
        <tr>
          <Th>{t("player")}</Th>
          {SKILLS.map((s) => (
            <Th key={s} numeric>
              {SKILL_COPY[s].name}
            </Th>
          ))}
        </tr>
      </THead>
      <TBody>
        {members.map((m) => (
          <tr key={m.id}>
            <Th scope="row">{m.id}</Th>
            {SKILLS.map((s) => {
              const rating = m.profile.skills[s].rating;
              return (
                <Td key={s} numeric className={rating === best[s] ? "font-bold text-c1" : ""}>
                  {fixed(rating)}
                </Td>
              );
            })}
          </tr>
        ))}
      </TBody>
    </Table>
  );
};
