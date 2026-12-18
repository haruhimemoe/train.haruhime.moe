/**
 * @file src/app/training/page.tsx
 * @desc /training placeholder, so the header link lands somewhere. The training slice replaces it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { PageHeader, Text } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/** Page metadata (not indexed until the page is built). */
export const metadata: Metadata = { title: "Train", robots: { index: false } };

/**
 * @function TrainingPage
 * @returns {Promise<JSX.Element>} a placeholder
 */
export default async function TrainingPage() {
  const t = await getTranslations("train");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("nav.training")} />
      <Text tone="muted">{t("stub.soon")}</Text>
    </div>
  );
}
