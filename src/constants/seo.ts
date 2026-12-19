/**
 * @file src/constants/seo.ts
 * @desc train's site for next-kit's seo helpers, and each page's title and description.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { HARUHIME_ORG, type Site } from "@haruhimemoe/next-kit/seo";
import { SITE } from "@/constants/site";

/** The site every page's metadata builds on. */
export const SEO_SITE: Site = {
  name: SITE.name,
  url: SITE.url,
  title: "osu! skill profile and tournament practice",
  titleSuffix: SITE.title,
  shortTitleSuffix: "train",
  description:
    "See your osu! skills from your usual play: aim, tapping, reading, and the tourney skills alt, tech and precision, per mod, with off days and farm chokes left out.",
  ogImages: [
    {
      url: "/opengraph-image.png",
      width: 1200,
      height: 630,
      alt: "train: osu! skill profile and tournament practice",
      type: "image/png",
    },
  ],
  organization: HARUHIME_ORG,
  parent: { name: "haruhime.moe", url: SITE.parentUrl },
};

/** One page's path, title and description. */
export type PageSeo = { path: string; title: string; description: string };

/** The fixed pages' metadata. */
export const PAGE_SEO = {
  legal: {
    path: "/legal",
    title: "Legal",
    description:
      "The train.haruhime.moe terms for signing in and the privacy policy: what train stores when you sign in or save notes on your scores, why, and how long it keeps it.",
  },
  brand: {
    path: "/brand",
    title: "haruhime brand assets",
    description:
      "The haruhime name, logos, icon, colors and type, with the files to download, for tournament staff, wikis and press writing about train.haruhime.moe.",
  },
} as const satisfies Record<string, PageSeo>;

/** What train does, for the home page's structured data. */
export const APP_FEATURES: readonly string[] = [
  "Skill profile from pinned, best and recent scores",
  "Ratings follow usual play: pop-offs and bad days are left out",
  "Per-mod reads: NM, HD, HR, DT and more",
  "Your own notes: off days, farm chokes, self-ratings",
];
