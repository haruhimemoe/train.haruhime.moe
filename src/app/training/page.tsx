/**
 * @file src/app/training/page.tsx
 * @desc /training: import a mappool. Signed in: your saved pools and the save form. Anyone: try
 *       a pool for any osu! username without saving. Never indexed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { Card, Notice, PageHeader, TextLink } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ImportPoolForm } from "@/components/training/ImportPoolForm";
import { PreviewForm } from "@/components/training/PreviewForm";
import { SavedPoolList } from "@/components/training/SavedPoolList";
import { getCurrentUser } from "@/lib/auth-session";
import { listPools } from "@/services/training-pools";

/** Page metadata (not indexed: per-user). */
export const metadata: Metadata = { title: "Train", robots: { index: false } };

/**
 * @function TrainingPage
 * @returns {Promise<JSX.Element>} the import page
 */
export default async function TrainingPage() {
  const t = await getTranslations("train.training");
  const user = await getCurrentUser();
  const pools = user ? await listPools(user.osuId) : [];
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} lead={t("lead")} />
      {user ? (
        <>
          <Card title={t("savedTitle")}>
            <SavedPoolList
              pools={pools.map((p) => ({
                id: p._id,
                name: p.name,
                maps: p.maps.length,
                importedAt: p.importedAt.toISOString(),
              }))}
            />
          </Card>
          <Card title={t("importTitle")}>
            <ImportPoolForm />
          </Card>
        </>
      ) : (
        <Notice>
          <TextLink href="/signin?next=/training">{t("signInToSave")}</TextLink>
        </Notice>
      )}
      <Card title={t("previewTitle")}>
        <PreviewForm username={user?.username ?? ""} />
      </Card>
    </div>
  );
}
