/**
 * @file src/utils/legal-markdown.ts
 * @desc Options for next-kit's readContentMarkdown on the legal pages: the site's origin, then
 *       next-kit's legalMarkdownTransform so a legal page's self-closing blocks
 *       (`<YourRights />`, `<Processors />`, ...) render as real Markdown, then ui's MDX
 *       transforms. They back the .md mirrors and /llms-full.txt. Pure.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { legalMarkdownTransform } from "@haruhimemoe/next-kit/legal";
import { mdxMarkdownTransforms } from "@haruhimemoe/ui/remark";
import { LEGAL_SITE } from "@/constants/legal-site";
import { SITE } from "@/constants/site";

/** readContentMarkdown's options for the legal section. */
export const LEGAL_MARKDOWN_OPTIONS = {
  siteUrl: SITE.url,
  transforms: [legalMarkdownTransform(LEGAL_SITE), ...mdxMarkdownTransforms],
} as const;
