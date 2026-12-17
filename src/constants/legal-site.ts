/**
 * @file src/constants/legal-site.ts
 * @desc What train stores and who processes it, for next-kit's legal page templates.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import type { LegalSite } from "@haruhimemoe/next-kit/legal";

/** train's facts for the legal pages. */
export const LEGAL_SITE: LegalSite = {
  siteName: "train.haruhime.moe",
  operator: "the operator of train.haruhime.moe",
  contactEmail: "haruhime@haruhime.moe",
  effectiveDate: "2026-12-16",
  stores: [
    {
      what: "Your notes on your scores, if you save them",
      why: "off-day ranges, mod groups whose chokes don't count, and how you rate your own skills, so your profile reads the way you asked",
    },
    {
      what: "Map difficulty",
      why: "each map's difficulty after mods, worked out from osu!'s public beatmap files, so a repeat visit doesn't fetch them again",
    },
    {
      what: "Rate-limit counters",
      why: "short-lived, per IP address or account, to stop floods; deleted automatically within about two hours",
    },
  ],
  processors: [
    { name: "MongoDB Atlas", purpose: "stores the data listed above." },
    {
      name: "haruhime.moe",
      purpose: "runs sign-in and keeps the account and sessions train reads to know who you are.",
    },
    {
      name: "osu! (ppy Pty Ltd)",
      purpose:
        "confirms sign-in for haruhime.moe and answers the score and beatmap lookups train makes.",
    },
  ],
  cookies: [
    "haruhime.moe's session cookie (on .haruhime.moe) keeps you signed in; train only reads it. It's HttpOnly, so page scripts can't read it.",
    "`haruhime-signed-in`, also set by haruhime.moe, tells the page to check whether you're signed in. Page scripts can read it, and it holds no personal data.",
  ],
  hosting:
    "train reads public scores from osu! each time a profile is shown and doesn't keep them. It keeps only the notes you save and each map's difficulty.",
};
