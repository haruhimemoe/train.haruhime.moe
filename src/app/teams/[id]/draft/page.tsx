/**
 * @file src/app/teams/[id]/draft/page.tsx
 * @desc /teams/[id]/draft?opponent=&pool=&steps=: pick and ban advice against an opponent team
 *       on a saved pool, and the step-through simulator. Steps live in the URL, so each step
 *       re-runs draftAdvice here and the draft can be shared; bad steps are dropped and
 *       tiebreakers are never offered. Not theirs: 404. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { draftAdvice } from "@haruhimemoe/analysis";
import { Card, Notice, PageHeader, StatList, Text, TextLink } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { DraftBoard } from "@/components/teams/DraftBoard";
import { PoolPicker } from "@/components/teams/PoolPicker";
import { TeamStatus } from "@/components/teams/TeamStatus";
import { requireUser } from "@/lib/auth-session";
import { listPools, loadPoolInputs } from "@/services/team-pools";
import { loadTeamView } from "@/services/team-view";
import { listTeams } from "@/services/teams";
import { parseSteps, perMapFor } from "@/utils/team-draft";

type Query = { opponent?: string; pool?: string; steps?: string };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Draft", robots: { index: false } };

/**
 * @function DraftPage
 * @param props {Props} our team id, and ?opponent=, ?pool=, ?steps=
 * @returns {Promise<JSX.Element>} the pickers, the advice and the simulator
 */
export default async function DraftPage({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/teams/${id}/draft`);
  const ours = await loadTeamView(user.osuId, id);
  if (!ours) notFound();
  const t = await getTranslations("train.teams");
  const [teams, pools] = await Promise.all([listTeams(user.osuId), listPools(user.osuId)]);
  const opponents = teams
    .filter((x) => x.id !== id)
    .sort((a, b) => Number(b.kind === "opponent") - Number(a.kind === "opponent"));
  const opponentId = opponents.some((o) => o.id === query.opponent) ? query.opponent : undefined;
  const [theirs, pool] = await Promise.all([
    opponentId ? loadTeamView(user.osuId, opponentId) : Promise.resolve(null),
    query.pool ? loadPoolInputs(user.osuId, query.pool) : Promise.resolve(null),
  ]);
  const ready = theirs && pool && ours.members.length > 0 && theirs.members.length > 0;
  const steps = pool ? parseSteps(query.steps, pool.slots) : [];
  const perMap = perMapFor(ours.team.members.length);
  const advice = ready
    ? draftAdvice(ours.members, theirs.members, pool.inputs, {
        perMap,
        taken: steps,
        reserved: pool.reserved,
      })
    : null;
  const base = `/teams/${id}/draft?opponent=${opponentId ?? ""}&pool=${encodeURIComponent(query.pool ?? "")}`;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`${t("draft.title")}: ${ours.team.name}`} lead={t("draft.lead")} />
      <TextLink href={`/teams/${id}`}>{ours.team.name}</TextLink>
      <Card>
        {opponents.length === 0 ? (
          <Text tone="muted">{t("draft.noOpponents")}</Text>
        ) : pools.length === 0 ? (
          <Text tone="muted">{t("pool.noPools")}</Text>
        ) : (
          <PoolPicker
            action={`/teams/${id}/draft`}
            pools={pools}
            pool={query.pool}
            opponents={opponents.map((o) => ({ id: o.id, name: o.name }))}
            opponent={opponentId}
          />
        )}
      </Card>
      <TeamStatus view={ours} />
      {theirs ? <TeamStatus view={theirs} /> : null}
      {query.pool && !pool ? <Notice tone="error">{t("pool.missing")}</Notice> : null}
      {pool && pool.pending > 0 ? (
        <Notice>{t("pool.pending", { count: pool.pending })}</Notice>
      ) : null}
      {theirs && pool && !ready ? <Notice>{t("draft.waitingBoth")}</Notice> : null}
      {advice && pool ? (
        <>
          <Card title={t("draft.advice")}>
            <StatList
              items={[
                { label: t("draft.banAction"), value: advice.ban ?? "-" },
                { label: t("draft.pickAction"), value: advice.pick ?? "-" },
                { label: t("assign.players"), value: t("pool.perMap", { count: perMap }) },
              ]}
            />
            {pool.reserved.length > 0 ? (
              <Text size="sm" tone="muted">
                {t("draft.reserved", { keys: pool.reserved.join(", ") })}
              </Text>
            ) : null}
          </Card>
          <Card title={t("draft.board")}>
            <DraftBoard edges={advice.edges} steps={steps} base={base} />
          </Card>
        </>
      ) : null}
    </div>
  );
}
