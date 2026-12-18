/**
 * @file src/app/scout/page.tsx
 * @desc /scout: the scout form. With both names (?a=&b=) it opens /scout/<a>/vs/<b>.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ScoutForm } from "@/components/scout/ScoutForm";
import { readPlayer, scoutHref } from "@/utils/scout";

type Props = { searchParams: Promise<{ a?: string; b?: string }> };

/** Page metadata. */
export const metadata: Metadata = {
  title: "Scout",
  description: "Compare two osu! players skill by skill and mod by mod.",
};

/**
 * @function ScoutPage
 * @param props {Props} the names typed, if any
 * @returns {Promise<JSX.Element>} the form, or a redirect to the comparison
 */
export default async function ScoutPage({ searchParams }: Props) {
  const params = await searchParams;
  const a = readPlayer(params.a);
  const b = readPlayer(params.b);
  if (a && b) redirect(scoutHref(a, b));
  const t = await getTranslations("train.scout");
  const tried = params.a !== undefined || params.b !== undefined;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} lead={t("intro")} />
      <ScoutForm a={params.a} b={params.b} missing={tried} />
    </div>
  );
}
