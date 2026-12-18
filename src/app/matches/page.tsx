/**
 * @file src/app/matches/page.tsx
 * @desc /matches: the match form. With ?match= (an mp link or id) it opens /matches/<id>.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { MatchForm } from "@/components/matches/MatchForm";
import { readMatchInput } from "@/utils/match-report";

type Props = { searchParams: Promise<{ match?: string }> };

/** Page metadata. */
export const metadata: Metadata = {
  title: "Matches",
  description: "Match costs for any osu! multiplayer match.",
};

/**
 * @function MatchesPage
 * @param props {Props} the typed match, if any
 * @returns {Promise<JSX.Element>} the form, or a redirect to the match
 */
export default async function MatchesPage({ searchParams }: Props) {
  const { match } = await searchParams;
  const id = readMatchInput(match);
  if (id !== null) redirect(`/matches/${id}`);
  const t = await getTranslations("train.scout.matches");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} lead={t("intro")} />
      <MatchForm value={match} invalid={match !== undefined} />
    </div>
  );
}
