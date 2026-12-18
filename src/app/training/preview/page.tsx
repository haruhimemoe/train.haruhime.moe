/**
 * @file src/app/training/preview/page.tsx
 * @desc /training/preview?pool=&u=: a pool (paste or pools.haruhime.moe link) fitted to any
 *       player, without saving. One profile lookup. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Card, Notice, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BadLines } from "@/components/training/BadLines";
import { PreviewForm } from "@/components/training/PreviewForm";
import { TrainingResult } from "@/components/training/TrainingResult";
import { MAX_POOL_TEXT } from "@/constants/training";
import { loadProfileWithSamples } from "@/lib/profile-request";
import { readPoolInput } from "@/services/training-pools";

type Props = { searchParams: Promise<{ pool?: string | string[]; u?: string | string[] }> };

/** Page metadata (not indexed). */
export const metadata: Metadata = { title: "Pool preview", robots: { index: false } };

const one = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

/**
 * @function TrainingPreviewPage
 * @param props {Props} ?pool= and ?u=
 * @returns {Promise<JSX.Element>} the pool fitted to the player
 */
export default async function TrainingPreviewPage({ searchParams }: Props) {
  const query = await searchParams;
  const pool = one(query.pool).slice(0, MAX_POOL_TEXT);
  const username = one(query.u).slice(0, 32);
  if (!pool || !username) redirect("/training");
  const t = await getTranslations("train.training");
  const input = await readPoolInput(pool);
  const result = input.ok ? await loadProfileWithSamples(username) : null;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={input.ok ? t("previewFor", { username, name: input.name }) : t("previewTitle")}
      />
      {input.ok && result ? (
        <>
          <BadLines errors={input.errors} />
          <TrainingResult maps={input.maps} result={result} />
        </>
      ) : (
        <>
          <Notice tone="error">{input.ok ? t("noPool") : input.reason}</Notice>
          <BadLines errors={input.errors} />
        </>
      )}
      <Card title={t("previewTitle")}>
        <PreviewForm pool={pool} username={username} />
      </Card>
    </div>
  );
}
