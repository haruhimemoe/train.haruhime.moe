/**
 * @file src/components/teams/TeamStatus.tsx
 * @desc Notices about a team's profiles: players still being read, osu! being busy, players
 *       with no scores, nobody read yet.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Notice } from "@haruhimemoe/ui";
import { getTranslations } from "next-intl/server";
import type { TeamView } from "@/services/team-view";

/** The team view. */
export type TeamStatusProps = { view: TeamView };

/**
 * @function TeamStatus
 * @param props {TeamStatusProps} the view
 * @returns {Promise<JSX.Element | null>} the notices that apply, or nothing
 */
export const TeamStatus = async ({ view }: TeamStatusProps) => {
  const t = await getTranslations("train.teams");
  const notes = [
    view.busy ? t("busy") : null,
    view.waiting > 0 ? t("loading", { count: view.waiting }) : null,
    view.noScores.length > 0 ? t("noScores", { names: view.noScores.join(", ") }) : null,
    view.members.length === 0 && view.waiting === 0 && !view.busy ? t("noMembers") : null,
  ].filter((n): n is string => n !== null);
  if (notes.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      {notes.map((note) => (
        <Notice key={note}>{note}</Notice>
      ))}
    </div>
  );
};
