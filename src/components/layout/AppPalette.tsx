/**
 * @file src/components/layout/AppPalette.tsx
 * @desc The command palette (Ctrl K / Cmd K): ui's site commands (pages, haruhime tools, the
 *       repo, sign-in or the account page) plus "Open my profile" and sign-out when signed in.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

"use client";

import { uiLabels } from "@haruhimemoe/next-kit/i18n";
import { type Command, CommandPalette, siteCommands } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { navLinks, SITE } from "@/constants/site";
import { signOut, useAccount } from "@/lib/account";

/**
 * @function AppPalette
 * @returns {JSX.Element} the palette, mounted once in the root layout
 */
export const AppPalette = () => {
  const t = useTranslations("train");
  const ui = uiLabels(useTranslations("ui"));
  const account = useAccount();
  const signedIn = account.status === "signed-in";

  const commands: Command[] = [
    ...siteCommands({
      pages: navLinks(t),
      repo: SITE.repoUrl,
      account: { signedIn, signInHref: "/signin", accountHref: "/account" },
      labels: ui.siteCommands,
    }),
    {
      id: "train.account.profile",
      title: t("palette.profile"),
      group: ui.siteCommands.account,
      when: () => signedIn,
      run: (ctx) => ctx.navigate("/me"),
    },
    {
      id: "train.account.sign-out",
      title: ui.account.signOut,
      group: ui.siteCommands.account,
      when: () => signedIn,
      run: () => {
        void signOut();
      },
    },
  ];

  return (
    <CommandPalette
      storageKey="train"
      commands={commands}
      labels={ui.palette}
      placeholder={ui.paletteProps.placeholder}
      label={ui.paletteProps.label}
    />
  );
};
