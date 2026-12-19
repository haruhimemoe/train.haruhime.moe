/**
 * @file src/app/page.tsx
 * @desc Home: what train does, a player lookup and a link to your own profile, with the Organization, WebSite and WebApplication JSON-LD.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Sat Dec 19, 2026
 */

import { HARUHIME_ORG, homeMetadata, ld } from "@haruhimemoe/next-kit/seo";
import { ButtonLink, Card, JsonLd, PageHeader } from "@haruhimemoe/ui";
import { useTranslations } from "next-intl";
import { PlayerLookup } from "@/components/home/PlayerLookup";
import { APP_FEATURES, SEO_SITE } from "@/constants/seo";

/** The home page's metadata. */
export const metadata = homeMetadata(SEO_SITE);

const HOME_LD = ld.graph(
  ld.organization(HARUHIME_ORG),
  ld.webSite(SEO_SITE),
  ld.webApplication(SEO_SITE, {
    name: "train: osu! skill profile",
    category: "UtilitiesApplication",
    features: APP_FEATURES,
  }),
);

/**
 * @function HomePage
 * @returns {JSX.Element} the home page
 */
const HomePage = () => {
  const t = useTranslations("train.home");
  return (
    <div className="flex flex-col gap-6">
      <JsonLd data={HOME_LD} />
      <PageHeader
        title={t("title")}
        lead={t("lead")}
        actions={<ButtonLink href="/me">{t("mine")}</ButtonLink>}
      />
      <Card title={t("lookup")}>
        <PlayerLookup label={t("username")} submit={t("go")} />
      </Card>
    </div>
  );
};

export default HomePage;
