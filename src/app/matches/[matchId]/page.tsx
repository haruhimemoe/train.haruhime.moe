/**
 * @file src/app/matches/[matchId]/page.tsx
 * @desc /matches/<id>: one osu! match's costs (?formula=, ?warmups=). A finished match is read from osu! once and cached; an unknown id is a 404. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { EmptyState, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { MatchView } from "@/components/matches/MatchView";
import { loadMatchForPage } from "@/lib/match-request";
import { readReportOptions } from "@/utils/match-report";

type Props = {
  params: Promise<{ matchId: string }>;
  searchParams: Promise<{ formula?: string; warmups?: string }>;
};

/** Page metadata (not indexed). */
export const metadata: Metadata = { title: "Match", robots: { index: false } };

const readId = (raw: string): number | null =>
  /^\d{1,12}$/.test(raw) && Number(raw) > 0 ? Number(raw) : null;

/**
 * @function MatchPage
 * @param props {Props} the match id and options
 * @returns {Promise<JSX.Element>} the match's costs, busy, or a 404
 */
export default async function MatchPage({ params, searchParams }: Props) {
  const id = readId((await params).matchId);
  if (id === null) notFound();
  const options = readReportOptions(await searchParams);
  const result = await loadMatchForPage(id);
  if (result.status === "not-found") notFound();
  const t = await getTranslations("train.scout");
  if (result.status === "busy") {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("matches.title")} />
        <EmptyState title={t("busyTitle")}>{t("busy")}</EmptyState>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={result.match.name} />
      <MatchView match={result.match} finished={result.finished} options={options} />
    </div>
  );
}
