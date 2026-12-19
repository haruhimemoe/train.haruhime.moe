/**
 * @file src/app/maps/page.tsx
 * @desc /maps: the map skill catalog. Filters (skill, status, stars, length, mods) and the page
 *       come from search params; 50 rows a page, easiest first, each linking to osu!.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Sat Dec 19, 2026
 */

import { EmptyState, PageHeader, Pagination, Text } from "@haruhimemoe/ui";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MapsFilters } from "@/components/maps/MapsFilters";
import { MapsTable } from "@/components/maps/MapsTable";
import { CATALOG_PAGE_SIZE } from "@/constants/catalog";
import { readCatalog } from "@/services/catalog-read";
import { catalogHasSubShares } from "@/services/catalog-subs";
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
const MapsPage = async ({ searchParams }: Props) => {
  const filter = parseCatalogFilter(await searchParams);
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
      <Text tone="muted">{t("count", { total })}</Text>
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
