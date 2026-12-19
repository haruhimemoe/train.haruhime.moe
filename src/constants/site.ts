/**
 * @file src/constants/site.ts
 * @desc train's identity, links, sign-in paths, and the header, account menu and footer links.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Fri Dec 18, 2026
 */

import { SHARED_MARKER_COOKIE } from "@haruhimemoe/next-kit/auth-react";
import type { SiteFooterColumn } from "@haruhimemoe/ui";
import { CONTENT } from "@/constants/content";

/** Who and where train is. */
export const SITE = {
  name: "train",
  title: "train.haruhime.moe",
  url: "https://train.haruhime.moe",
  description:
    "osu! player analysis for tournament practice: a skill profile from your scores, built on your usual play, not one pop-off or one bad day.",
  contactEmail: "haruhime@haruhime.moe",
  /** The haruhime.moe Discord server, the footer's Discord icon. */
  discordUrl: "https://haruhime.moe/discord",
  /** Public source repository, linked from the footer. */
  repoUrl: "https://github.com/haruhimemoe/train.haruhime.moe",
  /** GitHub private vulnerability reporting, the first way to report one (SECURITY.md). */
  advisoriesUrl: "https://github.com/haruhimemoe/train.haruhime.moe/security/advisories/new",
  /** The parent brand, linked from the footer wordmark. */
  parentUrl: "https://www.haruhime.moe",
  /** The GitHub organization, linked from the footer's GitHub mark. */
  githubOrg: "https://github.com/haruhimemoe",
  trademarkNotice:
    "Not affiliated with or endorsed by ppy Pty Ltd. osu! is a trademark of ppy Pty Ltd.",
} as const;

/** The User-Agent train's server sends to osu!. */
export const SERVER_USER_AGENT = `${SITE.title} (+${SITE.url}; ${SITE.contactEmail})`;

/** Where sign-in lands when nothing else was asked for. */
export const DEFAULT_AFTER_SIGN_IN = "/me";

/** The hub's account page. */
export const HUB_ACCOUNT_URL = "https://www.haruhime.moe/account";

/** The hub's path that goes straight to osu! sign-in. */
export const HUB_DIRECT_SIGN_IN_PATH = "/api/signin/osu";

/** The hub's signed-in marker cookie, readable by page scripts. */
export const SIGNED_IN_COOKIE = SHARED_MARKER_COOKIE;

type T = (key: string) => string;

/**
 * @function navLinks
 * @param t {T} train's messages
 * @returns {{ href: string; label: string }[]} the header's links
 */
export const navLinks = (t: T): { href: string; label: string }[] => [
  { href: "/", label: t("nav.home") },
  { href: "/me", label: t("nav.profile") },
  { href: "/maps", label: t("nav.maps") },
  { href: "/scout", label: t("nav.scout") },
  { href: "/matches", label: t("nav.matches") },
  { href: "/training", label: t("nav.training") },
  { href: "/teams", label: t("nav.teams") },
  { href: "/training/periods", label: t("periods.nav") },
];

/**
 * @function accountMenuItems
 * @param t {T} train's messages
 * @returns {{ href: string; label: string }[]} the account menu's links
 */
export const accountMenuItems = (t: T): { href: string; label: string }[] => [
  { href: "/me", label: t("nav.profile") },
  { href: "/account", label: t("nav.settings") },
];

/**
 * @function footerColumns
 * @param t {T} train's messages
 * @param common {T} the shared messages
 * @returns {SiteFooterColumn[]} the footer's columns
 */
export const footerColumns = (t: T, common: T): SiteFooterColumn[] => [
  {
    title: "train",
    items: navLinks(t),
  },
  {
    title: common("footer.about"),
    items: [
      { href: SITE.repoUrl, label: common("footer.source") },
      { href: "/brand", label: common("footer.brand") },
      { href: `mailto:${SITE.contactEmail}`, label: SITE.contactEmail },
    ],
  },
  {
    title: common("footer.legal"),
    items: CONTENT.entries.legal.map(({ slug, title }) => ({
      href: `/legal/${slug}`,
      label: title,
    })),
  },
];
