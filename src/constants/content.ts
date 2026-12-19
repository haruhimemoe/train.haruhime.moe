/**
 * @file src/constants/content.ts
 * @desc The content registry (next-kit's defineContent): the legal pages only. train has no docs or guides yet, so those sections ship no routes.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { defineContent } from "@haruhimemoe/next-kit/docs";
import { legalEntries } from "@haruhimemoe/next-kit/legal";
import { LEGAL_SITE } from "@/constants/legal-site";

/** Every docs, guides and legal page train serves. */
export const CONTENT = defineContent({
  docs: [],
  guides: [],
  legal: legalEntries(LEGAL_SITE, {
    privacy: {
      title: "Privacy",
      description: "What train.haruhime.moe stores, why, and for how long.",
      lastUpdated: "2026-12-19",
    },
    terms: {
      title: "Terms",
      description: "The rules for signing in and using train.haruhime.moe.",
      lastUpdated: "2026-12-16",
    },
  }),
});
