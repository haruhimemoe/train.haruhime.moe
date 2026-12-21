/**
 * @file src/components/layout/Footer.tsx
 * @desc Site footer: the train / About / Legal link columns with ui's "haruhime tools" column
 *       (packs, pools, All tools) after train, one line of fine print (we never
 *       host images, the affiliation notice), and the row linking the parent brand, the Discord
 *       server and the haruhimemoe GitHub org.
 * @author David @dvhsh (https://dvh.sh)
 * @created Mon Sep 28, 2026
 * @modified Sat Dec 19, 2026
 */

import { LOCALES } from "@haruhimemoe/messages";
import { LocaleSelect, SiteFooter } from "@haruhimemoe/ui";
import { useLocale, useTranslations } from "next-intl";
import { footerColumns, SITE } from "@/constants/site";

/**
 * @function Footer
 * @returns {JSX.Element} ui's SiteFooter with the columns, the Discord and GitHub links and the
 *          trademark notice
 */
export const Footer = () => {
  const t = useTranslations("train");
  const common = useTranslations("common");
  const ui = useTranslations("ui");
  const locale = useLocale();
  return (
    <SiteFooter
      columns={footerColumns(t, common)}
      sortLinks={false}
      navLabel={ui("shell.footerNav")}
      tools={{ title: ui("shell.tools"), allLabel: ui("shell.allTools") }}
      extra={
        <LocaleSelect
          locales={LOCALES}
          value={locale}
          label={ui("shell.language")}
          cookieDomain=".haruhime.moe"
        />
      }
      finePrint={t("footer.finePrint")}
      parentHref={SITE.parentUrl}
      githubHref={SITE.githubOrg}
      discordHref={SITE.discordUrl}
    />
  );
};
