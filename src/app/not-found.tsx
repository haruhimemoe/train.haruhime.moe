/**
 * @file src/app/not-found.tsx
 * @desc 404 page, titled "Page not found · train.haruhime.moe" and noindex. Under Next 16 a page
 *       that calls notFound() (a missing page) serves an empty error shell with this
 *       metadata and a 404, and the browser renders this page (AGENTS.md).
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Wed Dec 16, 2026
 */

import { notFoundMetadata } from "@haruhimemoe/next-kit/seo";
import { ButtonLink, PageHeader } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { SEO_SITE } from "@/constants/seo";

/** "Page not found · train.haruhime.moe", noindex. */
export const metadata: Metadata = notFoundMetadata(SEO_SITE);

/**
 * @function NotFound
 * @returns {JSX.Element} the 404 page with links back
 */
export default function NotFound() {
  const t = useTranslations("common.notFound");
  return (
    <PageHeader
      title={t("title")}
      lead={t("lead")}
      actions={
        <ButtonLink href="/" variant="secondary">
          {t("home")}
        </ButtonLink>
      }
    />
  );
}
