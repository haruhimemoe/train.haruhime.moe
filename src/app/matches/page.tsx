/**
 * @file src/app/matches/page.tsx
 * @desc /matches placeholder, so the header link lands somewhere. The matches slice replaces it.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { PageHeader, Text } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/** Page metadata (not indexed until the page is built). */
export const metadata: Metadata = { title: "Matches", robots: { index: false } };

/**
 * @function MatchesPage
 * @returns {Promise<JSX.Element>} a placeholder
 */
export default async function MatchesPage() {
  const t = await getTranslations("train");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("nav.matches")} />
      <Text tone="muted">{t("stub.soon")}</Text>
    </div>
  );
}
