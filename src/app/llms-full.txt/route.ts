/**
 * @file src/app/llms-full.txt/route.ts
 * @desc /llms-full.txt: every registered page in Markdown (next-kit's contentLlmsFull): the legal pages.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { contentLlmsFull } from "@haruhimemoe/next-kit/docs";
import { readContentMarkdown } from "@haruhimemoe/next-kit/docs/files";
import { textResponse } from "@haruhimemoe/next-kit/seo";
import { CONTENT } from "@/constants/content";
import { SEO_SITE } from "@/constants/seo";
import { SITE } from "@/constants/site";
import { LEGAL_MARKDOWN_OPTIONS } from "@/utils/legal-markdown";

/** Built once at build time. */
export const dynamic = "force-static";

/**
 * @function GET
 * @returns {Promise<Response>} the full Markdown, cached for an hour (a day on the CDN)
 */
export async function GET() {
  const body = await contentLlmsFull({
    site: SEO_SITE,
    title: SITE.title,
    summary: SITE.description,
    content: CONTENT,
    read: (section, slug) =>
      readContentMarkdown(CONTENT, section, slug, LEGAL_MARKDOWN_OPTIONS).then((md) => md ?? ""),
  });
  return textResponse(body, { type: "text/markdown", maxAge: 3600, sMaxAge: 86400 });
}
