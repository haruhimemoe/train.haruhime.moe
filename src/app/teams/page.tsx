/**
 * @file src/app/teams/page.tsx
 * @desc /teams: the signed-in player's saved teams (theirs and opponents) and the form for a new
 *       one. Signed out: the hub's sign-in, back here. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Card, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TeamForm } from "@/components/teams/TeamForm";
import { TeamList } from "@/components/teams/TeamList";
import { requireUser } from "@/lib/auth-session";
import { listTeams } from "@/services/teams";

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Teams", robots: { index: false } };

/**
 * @function TeamsPage
 * @returns {Promise<JSX.Element>} the team list and the new team form
 */
export default async function TeamsPage() {
  const user = await requireUser("/teams");
  const [t, teams] = await Promise.all([getTranslations("train.teams"), listTeams(user.osuId)]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} lead={t("lead")} />
      <Card title={t("yours")}>
        <TeamList teams={teams} />
      </Card>
      <Card title={t("create")}>
        <TeamForm />
      </Card>
    </div>
  );
}
