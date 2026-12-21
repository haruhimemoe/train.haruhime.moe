/**
 * @file src/app/teams/[id]/page.tsx
 * @desc /teams/[id]: one of the signed-in player's teams. Reads at most one player's profile per
 *       view, then shows skill coverage and weak spots, each player's skills, and with ?pool= a
 *       saved pool's maps assigned to players. Not theirs: 404. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Mon Dec 21, 2026
 */

import { assignPlayers, teamProfile } from "@haruhimemoe/analysis";
import { ButtonLink, Card, Notice, PageHeader, Text, TextLink } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AssignmentTable } from "@/components/teams/AssignmentTable";
import { CoverageTable } from "@/components/teams/CoverageTable";
import { DeleteTeamButton } from "@/components/teams/DeleteTeamButton";
import { PoolPicker } from "@/components/teams/PoolPicker";
import { RosterTable } from "@/components/teams/RosterTable";
import { TeamForm } from "@/components/teams/TeamForm";
import { TeamPlayers } from "@/components/teams/TeamPlayers";
import { TeamStatus } from "@/components/teams/TeamStatus";
import { requireUser } from "@/lib/auth-session";
import { listPools, loadPoolInputs } from "@/services/team-pools";
import { loadTeamView } from "@/services/team-view";
import { perMapFor } from "@/utils/team-draft";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ pool?: string }> };

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Team", robots: { index: false } };

/**
 * @function TeamPage
 * @param props {Props} the team id and ?pool=
 * @returns {Promise<JSX.Element>} the team's analysis
 */
export default async function TeamPage({ params, searchParams }: Props) {
  const [{ id }, { pool: poolId }] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/teams/${id}`);
  const view = await loadTeamView(user.osuId, id);
  if (!view) notFound();
  const t = await getTranslations("train.teams");
  const { team, members } = view;
  const [pools, pool] = await Promise.all([
    listPools(user.osuId),
    poolId ? loadPoolInputs(user.osuId, poolId) : Promise.resolve(null),
  ]);
  const perMap = perMapFor(team.members.length);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={team.name}
        lead={t(`kind.${team.kind}`)}
        actions={
          team.kind === "ours" ? (
            <ButtonLink href={`/teams/${team.id}/draft`}>{t("draft.link")}</ButtonLink>
          ) : null
        }
      />
      <TextLink href="/teams">{t("back")}</TextLink>
      <TeamPlayers members={team.members} label={t("roster.title")} />
      <TeamStatus view={view} />
      {members.length > 0 ? (
        <>
          <Card title={t("coverage.title")}>
            <CoverageTable coverage={teamProfile(members)} />
          </Card>
          <Card title={t("roster.title")}>
            <RosterTable members={members} />
          </Card>
        </>
      ) : null}
      <Card title={t("pool.title")}>
        <div className="flex flex-col gap-4">
          {pools.length === 0 ? (
            <Text tone="muted">{t("pool.noPools")}</Text>
          ) : (
            <PoolPicker action={`/teams/${team.id}`} pools={pools} pool={poolId} />
          )}
          {poolId && !pool ? <Notice tone="error">{t("pool.missing")}</Notice> : null}
          {pool && pool.pending > 0 ? (
            <Notice>{t("pool.pending", { count: pool.pending })}</Notice>
          ) : null}
          {pool && members.length > 0 ? (
            <>
              <Text size="sm">{t("pool.perMap", { count: perMap })}</Text>
              <AssignmentTable assignments={assignPlayers(members, pool.inputs, { perMap })} />
            </>
          ) : null}
        </div>
      </Card>
      <Card title={t("edit")}>
        <div className="flex flex-col gap-6">
          <TeamForm
            initial={{
              id: team.id,
              name: team.name,
              kind: team.kind,
              members: team.members.map((m) => m.username),
            }}
          />
          {/* Set apart from the form, so the one-way action isn't read as part of saving. */}
          <div className="border-b3 border-t pt-4">
            <DeleteTeamButton id={team.id} name={team.name} />
          </div>
        </div>
      </Card>
    </div>
  );
}
