/**
 * @file src/app/maps/page.tsx
 * @desc /maps: the map skill catalog. Filters (skill, status, stars, length, mods) and the page
 *       come from search params; 50 rows a page, easiest first, each linking to osu!.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { usualStars } from "@haruhimemoe/analysis";
import { EmptyState, PageHeader, Pagination, Text } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MapsFilters } from "@/components/maps/MapsFilters";
import { MapsTable } from "@/components/maps/MapsTable";
import { CATALOG_PAGE_SIZE } from "@/constants/catalog";
import { getCurrentUser } from "@/lib/auth-session";
import { readCatalog } from "@/services/catalog-read";
import { catalogHasSubShares } from "@/services/catalog-subs";
import { getPlayerProfile } from "@/services/profile";
import { defaultStars } from "@/utils/catalog-default";
import { catalogHref, parseCatalogFilter, type RawParams } from "@/utils/catalog-query";

type Props = { searchParams: Promise<RawParams> };

/** Page metadata. */
export const metadata: Metadata = {
  title: "Maps",
  description: "osu! standard maps sorted by the skill they ask for most.",
};

/**
 * @function MapsPage
 * @param props {Props} the filter as search params
 * @returns {Promise<JSX.Element>} the filters, the count, the table and the pages
 */
// The signed-in player's usual stars, from stored scores only (no osu! calls); null otherwise.
const signedInStars = async (): Promise<number | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const profile = await getPlayerProfile(user.osuId, null, new Date()).catch(() => null);
  return profile?.status === "ok" ? usualStars(profile.profile) : null;
};

const MapsPage = async ({ searchParams }: Props) => {
  const params = await searchParams;
  const parsed = parseCatalogFilter(params);
  // No ?stars= at all opens near the player's level (or 4 to 6), not at 0.1* beginner maps.
  // "Any" in the form sends ?stars= empty, which keeps every star rating.
  const usual = params.stars === undefined ? await signedInStars() : null;
  const filter = params.stars === undefined ? { ...parsed, stars: defaultStars(usual) } : parsed;
  const [t, { rows, total }, subs] = await Promise.all([
    getTranslations("train.maps"),
    readCatalog(filter),
    catalogHasSubShares(),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} lead={t("lead")} />
      <MapsFilters filter={filter} subs={subs || filter.sub !== null} />
      <Text tone="muted">
        {params.stars === undefined && filter.stars
          ? `${t("count", { total })}. ${usual === null ? "Starting at" : "Around your usual stars:"} ${filter.stars[0]} to ${filter.stars[1]}*. Pick Any stars to see them all.`
          : t("count", { total })}
      </Text>
      {rows.length === 0 ? (
        <EmptyState>{t("empty")}</EmptyState>
      ) : (
        <>
          <MapsTable rows={rows} />
          <Pagination
            page={filter.page}
            pageCount={pageCount}
            hrefFor={(page) => catalogHref(filter, page)}
          />
        </>
      )}
    </div>
  );
};

export default MapsPage;
