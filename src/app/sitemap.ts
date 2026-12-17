/**
 * @file src/app/sitemap.ts
 * @desc The sitemap: home, brand and the legal pages (next-kit's contentSitemap, dated by each page's lastUpdated). Profiles change with every score, so they stay out.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { contentSitemap } from "@haruhimemoe/next-kit/docs";
import { sitemapEntries } from "@haruhimemoe/next-kit/seo";
import type { MetadataRoute } from "next";
import { CONTENT } from "@/constants/content";
import { SEO_SITE } from "@/constants/seo";

/**
 * @function sitemap
 * @returns {MetadataRoute.Sitemap} every public page
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(SEO_SITE, [["/", "/brand"], contentSitemap(CONTENT)]);
}
