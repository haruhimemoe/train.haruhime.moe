/**
 * @file src/app/training/[poolId]/page.tsx
 * @desc A saved training pool for its owner: practice actions, the fit per slot with the best
 *       score since import, and the practice plan. Signed out: the hub's sign-in. Someone
 *       else's pool or none: 404. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { PageHeader, Text } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PoolActions } from "@/components/training/PoolActions";
import { TrainingResult } from "@/components/training/TrainingResult";
import { requireUser } from "@/lib/auth-session";
import { loadProfileWithSamples } from "@/lib/profile-request";
import { getPractice } from "@/services/practice";
import { getOwnedPool } from "@/services/training-pools";
import { dateOnly } from "@/utils/format";

type Props = { params: Promise<{ poolId: string }> };

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Training pool", robots: { index: false } };

/**
 * @function SavedPoolPage
 * @param props {Props} the pool id
 * @returns {Promise<JSX.Element>} the pool's fit and practice
 */
export default async function SavedPoolPage({ params }: Props) {
  const { poolId } = await params;
  const user = await requireUser(`/training/${encodeURIComponent(poolId)}`);
  const owned = await getOwnedPool(poolId, user.osuId);
  if (owned.status !== "ok") notFound();
  const { pool } = owned;
  const t = await getTranslations("train.training");
  const [result, practice] = await Promise.all([
    loadProfileWithSamples(user.osuId),
    getPractice(pool._id),
  ]);
  const lead = [
    t("mapsCount", { count: pool.maps.length }),
    t("importedOn", { date: dateOnly(pool.importedAt.toISOString()) }),
    pool.source === "pools" ? t("fromPools") : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={pool.name} />
      <Text tone="muted">{lead}</Text>
      <PoolActions poolId={pool._id} />
      <TrainingResult maps={pool.maps} result={result} practice={practice} />
    </div>
  );
}
