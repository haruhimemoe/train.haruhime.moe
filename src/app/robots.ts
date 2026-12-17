/**
 * @file src/app/robots.ts
 * @desc robots.txt through next-kit: everything public is crawlable; the API, sign-in, account and profile pages are not. AI crawlers are allowed.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { robots } from "@haruhimemoe/next-kit/seo";
import type { MetadataRoute } from "next";
import { SEO_SITE } from "@/constants/seo";

/**
 * @function robotsTxt
 * @returns {MetadataRoute.Robots} the rules
 */
export default function robotsTxt(): MetadataRoute.Robots {
  return robots(SEO_SITE, {
    allow: ["/"],
    disallow: ["/api/", "/signin", "/account", "/me", "/u/"],
    aiBots: "allow",
  });
}
