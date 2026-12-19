/**
 * @file src/constants/legal-site.ts
 * @desc What train stores and who processes it, for next-kit's legal page templates.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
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
      what: "Your saved pools, practice records and teams, if you save them",
      why: "osu! user IDs and beatmap IDs only (with your best score and tries per pool map, and a profile copy per team player for up to six hours), so you can train on a pool and plan a team",
    },
    {
      what: "Your training periods, sessions and daily skill index, if you plan a period",
      why: "dates, goals, minutes, focus, maps and notes you log, and one copy of your skill index per day you visit, so you can see how your goals moved",
    },
    {
      what: "Scores read for a player and how far the reading got",
      why: "public osu! scores with the player's osu! user ID, read in the background so a profile fills in over a few minutes; deleted with your train data",
    },
    {
      what: "Looked-up matches and the map catalog",
      why: "osu! multiplayer matches for up to 30 days and each public map's skill class; neither is about you",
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
    "`tz`, set by train, holds your browser's time zone so play times show in your local hours. It lasts a year and holds nothing else.",
    "`haruhime-signed-in`, also set by haruhime.moe, tells the page to check whether you're signed in. Page scripts can read it, and it holds no personal data.",
  ],
  hosting:
    "train reads public scores from osu! when a profile is shown and keeps them with the player's osu! user ID, so later reads start where the last one stopped. It also keeps the notes, pools, teams and training periods you save and each map's difficulty.",
};
