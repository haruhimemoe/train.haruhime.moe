/**
 * @file src/app/scout/[a]/vs/[b]/page.tsx
 * @desc /scout/<a>/vs/<b>: two players compared. Each side is one profile lookup through the osu! budget, so a scout costs two. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { ButtonLink, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ScoutView } from "@/components/scout/ScoutView";
import { loadProfileWithSamples } from "@/lib/profile-request";
import { readPlayer, scoutHref } from "@/utils/scout";

type Params = { params: Promise<{ a: string; b: string }> };

const names = async (params: Params["params"]) => {
  const raw = await params;
  return { a: readPlayer(decodeURIComponent(raw.a)), b: readPlayer(decodeURIComponent(raw.b)) };
};

/**
 * @function generateMetadata
 * @param props {Params} the two names
 * @returns {Promise<Metadata>} the title, not indexed
 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { a, b } = await names(params);
  return { title: `${a ?? "?"} vs ${b ?? "?"}`, robots: { index: false } };
}

/**
 * @function ScoutVsPage
 * @param props {Params} the two names
 * @returns {Promise<JSX.Element>} the comparison
 */
export default async function ScoutVsPage({ params }: Params) {
  const { a, b } = await names(params);
  if (!a || !b) notFound();
  const t = await getTranslations("train.scout");
  const resultA = await loadProfileWithSamples(a);
  const resultB = resultA.status === "busy" ? resultA : await loadProfileWithSamples(b);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("vsTitle", { a, b })}
        actions={
          <ButtonLink href={scoutHref(b, a)} variant="secondary">
            {t("swap")}
          </ButtonLink>
        }
      />
      <ScoutView a={{ name: a, result: resultA }} b={{ name: b, result: resultB }} />
    </div>
  );
}
