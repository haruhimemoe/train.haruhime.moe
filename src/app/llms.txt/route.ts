/**
 * @file src/app/llms.txt/route.ts
 * @desc /llms.txt: what train is and its pages, from the content registry (next-kit's contentLlmsTxt).
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { contentLlmsTxt } from "@haruhimemoe/next-kit/docs";
import { textResponse } from "@haruhimemoe/next-kit/seo";
import { CONTENT } from "@/constants/content";
import { SEO_SITE } from "@/constants/seo";
import { SITE } from "@/constants/site";

/** Built once at build time. */
export const dynamic = "force-static";

/**
 * @function GET
 * @returns {Response} the llms.txt, cached for an hour
 */
export function GET() {
  const text = contentLlmsTxt({
    site: SEO_SITE,
    title: SITE.title,
    summary: SITE.description,
    content: CONTENT,
  });
  return textResponse(text, { maxAge: 3600 });
}
