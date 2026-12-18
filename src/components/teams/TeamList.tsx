/**
 * @file src/components/teams/TeamList.tsx
 * @desc The signed-in player's saved teams: name (links to the team), ours or opponent, and how many players.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Badge, EmptyState, Table, TBody, Td, TextLink, THead, Th } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import type { Team } from "@/services/teams";

/** The teams to list. */
export type TeamListProps = { teams: readonly Team[] };

/**
 * @function TeamList
 * @param props {TeamListProps} the teams
 * @returns {Promise<JSX.Element>} a table of teams, or an empty note
 */
export const TeamList = async ({ teams }: TeamListProps) => {
  const t = await getTranslations("train.teams");
  if (teams.length === 0) return <EmptyState size="sm">{t("empty")}</EmptyState>;
  return (
    <Table caption={t("yours")} hideCaption scrollLabel={t("yours")}>
      <THead>
        <tr>
          <Th>{t("form.name")}</Th>
          <Th>{t("form.kind")}</Th>
          <Th numeric>{t("roster.title")}</Th>
        </tr>
      </THead>
      <TBody>
        {teams.map((team) => (
          <tr key={team.id}>
            <Th scope="row">
              <TextLink variant="plain" href={`/teams/${team.id}`}>
                {team.name}
              </TextLink>
            </Th>
            <Td>
              <Badge tone={team.kind === "ours" ? "accent" : "neutral"}>
                {t(`kind.${team.kind}`)}
              </Badge>
            </Td>
            <Td numeric>{team.members.length}</Td>
          </tr>
        ))}
      </TBody>
    </Table>
  );
};
