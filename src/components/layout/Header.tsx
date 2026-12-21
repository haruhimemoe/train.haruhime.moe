/**
 * @file src/components/layout/Header.tsx
 * @desc Site header: the library SiteHeader with the train wordmark, the main nav (Editor,
 *       Templates, Docs), the command palette button (opens AppPalette, mounted once in the
 *       root layout) and the account menu (client-side, so public pages still read no cookies).
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Mon Dec 21, 2026
 */

import { CommandPaletteButton, HeaderMenu, SiteHeader } from "@haruhimemoe/ui";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { accountMenuItems, navLinks, SITE } from "@/constants/site";
import { AccountMenu } from "@/lib/account";

/**
 * @function Header
 * @returns {JSX.Element} ui's SiteHeader with the wordmark, the nav, the palette button and the
 *          account menu
 */
export const Header = () => {
  const t = useTranslations("train");
  const ui = useTranslations("ui");
  return (
    <SiteHeader
      brand={
        <Link href="/" className="font-extrabold text-c1 text-xl tracking-tight">
          {SITE.name}
          <span aria-hidden="true" className="text-h1">
            .
          </span>
        </Link>
      }
      links={navLinks(t)}
      navLabel={ui("shell.mainNav")}
      className="train-header"
      actions={
        <>
          <CommandPaletteButton label={ui("palette.openLabel")} />
          <AccountMenu
            items={accountMenuItems(t)}
            signInLabel={ui("account.signIn")}
            signOutLabel={ui("account.signOut")}
          />
          {/* Phones: the eight links fold into this menu instead of wrapping onto two rows. Last
              in the row, so its end-aligned panel lines up with the page's right edge. */}
          <HeaderMenu
            className="train-menu sm:hidden"
            label="Menu"
            items={navLinks(t)}
            buttonClassName="rounded-md px-2 py-1 font-bold text-c2 text-sm"
          />
        </>
      }
    />
  );
};
