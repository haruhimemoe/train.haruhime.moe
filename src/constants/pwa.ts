/**
 * @file src/constants/pwa.ts
 * @desc train's web app manifest settings for next-kit's pwa helpers.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import type { PwaApp } from "@haruhimemoe/next-kit/pwa";
import { SEO_SITE } from "@/constants/seo";

/** The installed app's name, colors and description. */
export const PWA: PwaApp = {
  name: SEO_SITE.name,
  shortName: "train",
  description: SEO_SITE.description,
  hue: 235,
};
