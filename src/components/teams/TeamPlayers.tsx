/**
 * @file src/components/teams/TeamPlayers.tsx
 * @desc A team's players as osu! user cards, each linking to the player's osu! profile.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { CardGrid, PlayerCard } from "@haruhimemoe/ui";
import type { MemberRef } from "@/services/team-members";

/** The members to draw and the grid's accessible name. */
export type TeamPlayersProps = { members: readonly MemberRef[]; label: string };

/**
 * @function TeamPlayers
 * @param props {TeamPlayersProps} the members and the list's accessible name
 * @returns {JSX.Element | null} a grid of player cards, or nothing for an empty team
 */
export const TeamPlayers = ({ members, label }: TeamPlayersProps) =>
  members.length === 0 ? null : (
    <CardGrid columns={3} gap="sm" aria-label={label}>
      {members.map((m) => (
        <PlayerCard key={m.osuId} username={m.username} userId={m.osuId} />
      ))}
    </CardGrid>
  );
